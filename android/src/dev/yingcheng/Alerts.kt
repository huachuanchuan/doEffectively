package dev.yingcheng

import android.app.*
import android.content.*
import android.content.pm.PackageManager
import android.os.Build
import java.time.Instant

class Alerts : BroadcastReceiver() {
    override fun onReceive(c: Context, intent: Intent) {
        schedule(c)
        Widgets.refresh(c)
    }

    companion object {
        fun schedule(c: Context) {
            val manager = c.getSystemService(AlarmManager::class.java)
            val flags = PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
            val pending = PendingIntent.getBroadcast(c, 13, Intent(c, Alerts::class.java), flags)
            val prefs = Data.prefs(c)
            val now = System.currentTimeMillis()
            val notified = prefs.getStringSet("notified", emptySet())!!.toMutableSet()
            val tasks = Data.records(c).tasks().filter { !it.done() }
            val live = mutableSetOf<String>()
            var next = Long.MAX_VALUE
            val focus = prefs.getLong("focus", 0)
            if (focus > now) next = focus
            else if (focus != 0L) {
                prefs.edit().remove("focus").apply()
                notify(c, 78, "本轮专注完成", "起身休息一下吧")
            }
            for (t in tasks) {
                val due = Instant.parse(t.getString("dueAt")).toEpochMilli()
                val key = t.getString("id") + "/" + due
                live.add(key)
                if (key in notified || due < now - 3600000) continue
                if (due - 300000 > now) next = minOf(next, due - 300000)
                else if (notify(c, key.hashCode(), if (due < now) "任务已到期" else "任务即将到期", t.getString("title"))) notified.add(key)
            }
            notified.retainAll(live)
            prefs.edit().putStringSet("notified", notified).apply()
            if (next == Long.MAX_VALUE) manager.cancel(pending)
            else manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pending)
        }

        fun notify(c: Context, id: Int, title: String, text: String): Boolean {
            if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) return false
            val manager = c.getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(NotificationChannel("due", "计划提醒", NotificationManager.IMPORTANCE_DEFAULT))
            val open = PendingIntent.getActivity(c, 0, Intent(c, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
            manager.notify(id, Notification.Builder(c, "due").setContentTitle(title).setContentText(text)
                .setSmallIcon(R.drawable.notice).setContentIntent(open).setAutoCancel(true).build())
            return true
        }
    }
}
