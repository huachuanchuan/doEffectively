package dev.yingcheng

import android.app.job.JobInfo
import android.app.job.JobParameters
import android.app.job.JobScheduler
import android.app.job.JobService
import android.content.ComponentName
import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import org.json.JSONObject
import java.security.KeyStore
import java.util.UUID
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

object Data {
    fun prefs(c: Context) = c.getSharedPreferences("yingcheng", Context.MODE_PRIVATE)
    private val pool = Executors.newSingleThreadExecutor()
    private val running = AtomicBoolean()
    private var revision = 0
    private var resync = false
    fun config(c: Context) = prefs(c).getString("server", "")!!
    fun user(c: Context) = prefs(c).getString("account", "")!!
    fun message(c: Context) = prefs(c).getString("message", "未配对")!!
    fun records(c: Context): Records {
        val p = prefs(c)
        val id = p.getString("author", null) ?: UUID.randomUUID().toString().also { p.edit().putString("author", it).apply() }
        return Records(p.getString("rows", "")!!, id)
    }

    private fun key(): SecretKey {
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        val alias = "yingcheng-sync"
        return (ks.getKey(alias, null) as? SecretKey) ?: KeyGenerator.getInstance("AES", "AndroidKeyStore").run {
            init(KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes("GCM").setEncryptionPaddings("NoPadding").build())
            generateKey()
        }
    }

    @Synchronized fun configure(c: Context, address: String, user: String, password: String) {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        val protected = if (address.isEmpty()) "" else {
            require(password.isNotEmpty())
            cipher.init(Cipher.ENCRYPT_MODE, key())
            Base64.encodeToString(cipher.iv + cipher.doFinal(password.toByteArray()), Base64.NO_WRAP)
        }
        revision++
        check(prefs(c).edit().putString("server", address).putString("account", user)
            .putString("password", protected).putString("message", if (address.isEmpty()) "未配对" else "正在连接…").commit())
        val scheduler = c.getSystemService(JobScheduler::class.java)
        if (address.isEmpty()) scheduler.cancel(24)
        else {
            scheduler.schedule(JobInfo.Builder(24, ComponentName(c, SyncJob::class.java))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPeriodic(900000L).setPersisted(true).build())
            sync(c)
        }
    }

    @Synchronized fun change(c: Context, block: (Records) -> Unit) {
        val db = records(c)
        block(db)
        save(c, db)
        sync(c)
    }

    private fun save(c: Context, db: Records) {
        val value = db.toString()
        if (value == prefs(c).getString("rows", "")) return
        check(prefs(c).edit().putString("rows", value).commit())
        Widgets.refresh(c)
        Alerts.schedule(c)
        c.sendBroadcast(android.content.Intent("dev.yingcheng.CHANGED").setPackage(c.packageName))
    }

    @Synchronized fun sync(context: Context, done: () -> Unit = {}) {
        val c = context.applicationContext
        val server = config(c)
        if (server.isEmpty()) return done()
        if (running.getAndSet(true)) { resync = true; return done() }
        val rev = revision
        val user = user(c)
        val p = prefs(c)
        val secret = p.getString("password", "")!!
        val raw = p.getString("rows", "")!!.ifEmpty { Records("", "").toString() }
        pool.execute {
            try {
                val encrypted = Base64.decode(secret, Base64.NO_WRAP)
                val cipher = Cipher.getInstance("AES/GCM/NoPadding")
                cipher.init(Cipher.DECRYPT_MODE, key(), GCMParameterSpec(128, encrypted, 0, 12))
                val password = String(cipher.doFinal(encrypted, 12, encrypted.size - 12), Charsets.UTF_8)
                val incoming = Transport.exchange(server, user, password, raw)
                synchronized(this) {
                    if (revision == rev) {
                        val db = records(c)
                        db.merge(incoming)
                        save(c, db)
                        val time = java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("MM-dd HH:mm:ss"))
                        p.edit().putString("message", "已同步  $time").apply()
                    }
                }
            } catch (e: Exception) {
                val msg = if (e is IllegalStateException) e.message else null
                synchronized(this) {
                    if (revision == rev) p.edit().putString("message", msg ?: "同步失败，本地记录已保留。请检查网络、配对或证书").apply()
                }
            } finally {
                synchronized(this) {
                    running.set(false)
                    if (resync) { resync = false; sync(c) }
                }
                done()
            }
        }
    }
}

class SyncJob : JobService() {
    override fun onStartJob(params: JobParameters): Boolean {
        Data.sync(this) { jobFinished(params, false) }
        return true
    }
    override fun onStopJob(params: JobParameters) = true
}
