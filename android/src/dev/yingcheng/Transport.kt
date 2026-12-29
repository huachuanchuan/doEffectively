package dev.yingcheng

import java.io.ByteArrayOutputStream
import java.net.HttpURLConnection
import java.net.URI
import java.security.SecureRandom
import java.util.Base64
import javax.crypto.Cipher
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

object Transport {
    private const val limit = 12 * 1024 * 1024
    private data class Reply(val status: Int, val data: ByteArray, val tag: String?)

    private fun request(url: String, verb: String, payload: ByteArray?, headers: Map<String, String>): Reply {
        val c = URI(url).toURL().openConnection() as HttpURLConnection
        try {
            c.requestMethod = verb
            c.instanceFollowRedirects = false
            c.useCaches = false
            c.connectTimeout = 6000
            c.readTimeout = 15000
            headers.forEach { (k,v) -> c.setRequestProperty(k,v) }
            if (payload != null) {
                require(payload.size <= limit)
                c.doOutput = true
                c.setFixedLengthStreamingMode(payload.size)
                c.outputStream.use { it.write(payload) }
            }
            val status = c.responseCode
            val output = ByteArrayOutputStream()
            if (status == 200) c.inputStream.use {
                val buf = ByteArray(8192)
                while (true) {
                    val count = it.read(buf)
                    if (count < 0) break
                    require(output.size() + count <= limit)
                    output.write(buf, 0, count)
                }
            }
            return Reply(status, output.toByteArray(), c.getHeaderField("ETag"))
        } finally { c.disconnect() }
    }

    private fun lan(address: String, code: String, raw: String): String {
        require(address.matches(Regex("""(10|127|192\.168|172\.(1[6-9]|2[0-9]|3[01]))\.[0-9.]+""")) &&
            address.split('.').let { it.size == 4 && it.all { part -> part.toIntOrNull() in 0..255 } })
        require(code.matches(Regex("[a-fA-F0-9]{32}")))
        val key = SecretKeySpec(code.chunked(2).map { it.toInt(16).toByte() }.toByteArray(), "AES")
        val iv = ByteArray(12).also { SecureRandom().nextBytes(it) }
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, key, GCMParameterSpec(128, iv))
        cipher.updateAAD("request".toByteArray())
        val reply = request("http://$address:38421/sync", "POST", iv + cipher.doFinal(raw.toByteArray()),
            mapOf("Content-Type" to "application/octet-stream"))
        check(reply.status == 200 && reply.data.size >= 28) { "请核对配对码和电脑地址" }
        cipher.init(Cipher.DECRYPT_MODE, key, GCMParameterSpec(128, reply.data, 0, 12))
        cipher.updateAAD(iv)
        return String(cipher.doFinal(reply.data, 12, reply.data.size - 12), Charsets.UTF_8)
    }

    @JvmStatic fun exchange(address: String, user: String, secret: String, raw: String): String {
        if (user.isEmpty()) return lan(address, secret, raw)
        val base = URI(address)
        require((base.scheme == "https" || (base.scheme == "http" && base.host == "127.0.0.1")) &&
            base.host != null && base.rawUserInfo == null && base.query == null && base.fragment == null)
        val url = address.trimEnd('/') + "/yingcheng-v1.json"
        val headers = mapOf("Authorization" to "Basic " + Base64.getEncoder().encodeToString("$user:$secret".toByteArray()))
        repeat(3) {
            val get = request(url, "GET", null, headers)
            check(get.status == 200 || get.status == 404) { "WebDAV ${get.status}" }
            val state = Records(raw, "sync")
            val condition = if (get.status == 404) "If-None-Match" to "*" else {
                val old = String(get.data, Charsets.UTF_8)
                state.merge(old)
                if (Records(old, "sync").toString() == state.toString()) return state.toString()
                check(!get.tag.isNullOrBlank() && !get.tag.startsWith("W/")) { "需要强 ETag" }
                "If-Match" to get.tag
            }
            val saved = state.toString()
            val put = request(url, "PUT", saved.toByteArray(), headers + condition + ("Content-Type" to "application/json"))
            if (put.status in 200..299) return saved
            check(put.status == 412) { "WebDAV ${put.status}" }
        }
        error("同时写入，稍后重试")
    }
}
