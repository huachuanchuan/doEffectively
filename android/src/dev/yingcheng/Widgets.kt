package dev.yingcheng

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.*
import android.graphics.*
import android.os.Bundle
import android.view.View
import android.widget.RemoteViews
import org.json.JSONObject
import java.time.*
import java.time.format.DateTimeFormatter

fun JSONObject.due() = Instant.parse(getString("dueAt")).atZone(ZoneId.systemDefault())
fun JSONObject.done() = optBoolean("completed")
fun Records.tasks() = active("shortTasks").sortedWith(compareByDescending<JSONObject> { it.optBoolean("pinned") }.thenBy { it.due() })

class Mini : Widgets()
class Today : Widgets()
class Board : Widgets()

class WidgetAction : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val id = intent.getStringExtra("task") ?: return
        Data.change(context) { it.complete(id) }
    }
}

open class Widgets : AppWidgetProvider() {
    override fun onUpdate(c: Context, manager: AppWidgetManager, ids: IntArray) = refresh(c)
    override fun onAppWidgetOptionsChanged(c: Context, m: AppWidgetManager, id: Int, options: Bundle) = refresh(c)

    companion object {
        private fun glass(w: Int, h: Int, opacity: Int, light: Boolean): Bitmap {
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)
            val paint = Paint(Paint.ANTI_ALIAS_FLAG)
            val bounds = RectF(2f, 2f, w - 2f, h - 2f)
            val rgb = if (light) 0x10264a else 0xe9f4ff
            val a = opacity * 255 / 100
            paint.shader = LinearGradient(0f, 0f, w.toFloat(), h.toFloat(),
                intArrayOf((minOf(245,a+36) shl 24) or rgb, (a shl 24) or rgb, ((a*4/5) shl 24) or rgb),
                null, Shader.TileMode.CLAMP)
            canvas.drawRoundRect(bounds, 48f, 48f, paint)
            paint.style = Paint.Style.STROKE
            paint.strokeWidth = 3f
            paint.shader = LinearGradient(0f, 0f, w.toFloat(), h.toFloat(), 0xaaffffff.toInt(), 0x35ffffff, Shader.TileMode.CLAMP)
            canvas.drawRoundRect(bounds, 48f, 48f, paint)
            return bmp
        }

        private fun ring(percent: Int, ink: Int): Bitmap {
            val bmp = Bitmap.createBitmap(220, 220, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)
            val p = Paint(Paint.ANTI_ALIAS_FLAG)
            p.color = ink
            p.style = Paint.Style.STROKE
            p.strokeWidth = 15f
            p.strokeCap = Paint.Cap.ROUND
            p.alpha = 52
            canvas.drawCircle(110f, 110f, 94f, p)
            p.alpha = 255
            if (percent > 0) canvas.drawArc(16f,16f,204f,204f,-90f,percent*3.6f,false,p)
            p.style = Paint.Style.FILL
            p.textSize = 54f
            p.textAlign = Paint.Align.CENTER
            p.isFakeBoldText = true
            canvas.drawText("$percent%",110f,128f,p)
            return bmp
        }

        fun refresh(c: Context) {
            val manager = AppWidgetManager.getInstance(c)
            val day = LocalDate.now()
            val db = Data.records(c)
            val tasks = db.tasks()
            val today = tasks.filter { it.due().toLocalDate() == day }
            val pending = tasks.filter { !it.done() && it.due().toLocalDate() <= day }
            val percent = db.percent(today.count { it.done() }, today.size)
            val prefs = Data.prefs(c)
            val ink = prefs.getInt("ink", Color.WHITE)
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            fun open(action: String) = PendingIntent.getActivity(c, 0,
                Intent(c, MainActivity::class.java).setAction(action).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP), flags)

            for (type in listOf(Mini::class.java, Today::class.java, Board::class.java)) {
                for (id in manager.getAppWidgetIds(ComponentName(c, type))) {
                    val options = manager.getAppWidgetOptions(id)
                    val mini = type == Mini::class.java
                    val height = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, if (type == Board::class.java) 270 else 130)
                    val width = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, if (mini) 130 else 280)
                    val views = RemoteViews(c.packageName, R.layout.widget)
                    views.setImageViewBitmap(R.id.glass, glass(width.coerceIn(100,420)*2,height.coerceIn(100,400)*2,prefs.getInt("opacity",54),ink == Color.WHITE))
                    views.setTextViewText(R.id.day, if (mini) "今日" else day.format(DateTimeFormatter.ofPattern("M月d日")) + "    今日待办")
                    views.setTextViewText(R.id.summary, if (mini) "待办  ${pending.size} 项" else "待办  ${pending.size} 项     今日进度  $percent%")
                    for (view in listOf(R.id.day,R.id.summary,R.id.add)) views.setTextColor(view, ink)
                    views.setOnClickPendingIntent(R.id.card, open("home"))
                    views.setOnClickPendingIntent(R.id.add, open("add"))
                    views.removeAllViews(R.id.list)
                    if (mini) {
                        views.setViewVisibility(R.id.list, View.GONE)
                        views.setViewVisibility(R.id.ring, View.VISIBLE)
                        views.setImageViewBitmap(R.id.ring, ring(percent,ink))
                    } else {
                        val visible = pending.take(((height-68)/32).coerceIn(1, if (type == Board::class.java) 6 else 2))
                        if (visible.isEmpty()) views.setTextViewText(R.id.day, "今天没有待办")
                        for (task in visible) {
                            val row = RemoteViews(c.packageName, R.layout.entry)
                            val key = task.getString("id")
                            val title = task.getString("title")
                            row.setTextViewText(R.id.title, title)
                            row.setContentDescription(R.id.check, "完成$title")
                            row.setTextViewText(R.id.time, if (task.due().toLocalDate() < day) "逾期" else task.due().format(DateTimeFormatter.ofPattern("HH:mm")))
                            for (view in listOf(R.id.title,R.id.check,R.id.time)) row.setTextColor(view, ink)
                            val intent = Intent(c, WidgetAction::class.java).setAction(key).putExtra("task",key)
                            row.setOnClickPendingIntent(R.id.check, PendingIntent.getBroadcast(c,0,intent,flags))
                            views.addView(R.id.list, row)
                        }
                    }
                    manager.updateAppWidget(id, views)
                }
            }
        }
    }
}
