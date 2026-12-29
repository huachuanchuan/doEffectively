package dev.yingcheng

import android.app.*
import android.appwidget.AppWidgetManager
import android.content.*
import android.content.res.Configuration
import android.graphics.*
import android.graphics.drawable.GradientDrawable
import android.os.*
import android.text.InputType
import android.view.*
import android.widget.*
import org.json.JSONObject
import java.time.*
import java.time.format.DateTimeFormatter
import java.util.*

class MainActivity : Activity() {
    private val prefs by lazy { Data.prefs(this) }
    private val handler = Handler(Looper.getMainLooper())
    private val dark get() = prefs.getBoolean("dark", resources.configuration.uiMode and 48 == 32)
    private val dialogStyle get() = if (dark) android.R.style.Theme_Material_Dialog_Alert else android.R.style.Theme_Material_Light_Dialog_Alert
    private val ink get() = color(if (dark) "#EEF4FF" else "#162E51")
    private val dim get() = color(if (dark) "#B5C7E4" else "#59708D")
    private val blue get() = color(if (dark) "#95C4FF" else "#2057CA")
    private val sheet get() = color(if (dark) "#1C2D46" else "#FFFFFF")
    private val accent = color("#235CDC")
    private var tab = 0
    private var settings = false
    private var status: TextView? = null
    private var dialog: AlertDialog? = null
    private val date get() = LocalDate.now()
    private val events = object : BroadcastReceiver() {
        override fun onReceive(c: Context, i: Intent) { if (!settings && dialog == null) render() }
    }
    private val poll = object : Runnable {
        override fun run() {
            Data.sync(this@MainActivity)
            handler.postDelayed(this, 30000)
        }
    }
    private val stateListener = SharedPreferences.OnSharedPreferenceChangeListener { _, k ->
        if (k == "message") status?.text = Data.message(this)
    }

    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        if (Build.VERSION.SDK_INT >= 33) onBackInvokedDispatcher.registerOnBackInvokedCallback(0) { goBack() }
        val filter = IntentFilter("dev.yingcheng.CHANGED")
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(events, filter, RECEIVER_NOT_EXPORTED)
        else registerReceiver(events, filter)
        prefs.registerOnSharedPreferenceChangeListener(stateListener)
        render()
        if (intent.action == "add") edit(false)
        else if (Build.VERSION.SDK_INT >= 33 && !prefs.getBoolean("asked", false)) {
            prefs.edit().putBoolean("asked",true).apply()
            requestPermissions(arrayOf("android.permission.POST_NOTIFICATIONS"), 1)
        }
    }

    override fun onNewIntent(i: Intent) {
        super.onNewIntent(i)
        dialog?.dismiss()
        settings = false
        tab = 0
        render()
        if (i.action == "add") edit(false)
    }

    override fun onResume() {
        super.onResume()
        handler.post(poll)
        Alerts.schedule(this)
        if (!settings && dialog == null) render()
    }
    override fun onPause() { handler.removeCallbacks(poll); super.onPause() }
    override fun onDestroy() {
        unregisterReceiver(events)
        prefs.unregisterOnSharedPreferenceChangeListener(stateListener)
        super.onDestroy()
    }
    @Deprecated("API 26")
    override fun onBackPressed() = goBack()
    private fun goBack() {
        if (settings || tab != 0) { settings = false; tab = 0; render() }
        else moveTaskToBack(true)
    }

    private fun dp(n: Int) = (resources.displayMetrics.density * n).toInt()
    private fun color(s: String) = Color.parseColor(s)
    private fun round(fill: Int, radius: Int = 18) = GradientDrawable().apply {
        setColor(fill)
        cornerRadius = dp(radius).toFloat()
    }
    private fun box(horizontal: Boolean = false) = LinearLayout(this).apply {
        orientation = if (horizontal) LinearLayout.HORIZONTAL else LinearLayout.VERTICAL
        if (horizontal) gravity = Gravity.CENTER_VERTICAL
    }
    private fun View.pad(x: Int, y: Int = x) = setPadding(dp(x), dp(y), dp(x), dp(y))
    private fun LinearLayout.add(v: View, h: Int = -2, w: Int = -1, weight: Float = 0f, top: Int = 0) {
        addView(v, LinearLayout.LayoutParams(if (w < 0) w else dp(w), if (h < 0) h else dp(h), weight).apply { topMargin = dp(top) })
    }
    private fun label(s: String, size: Int = 14, fg: Int = ink, bold: Boolean = false) = TextView(this).apply {
        text = s
        textSize = size.toFloat()
        setTextColor(fg)
        if (bold) setTypeface(Typeface.DEFAULT, Typeface.BOLD)
        includeFontPadding = false
        gravity = Gravity.CENTER_VERTICAL
    }
    private fun button(s: String, primary: Boolean = false, action: () -> Unit) =
        label(s,15,if (primary) Color.WHITE else blue,true).apply {
            gravity = Gravity.CENTER
            background = round(if (primary) accent else sheet, 16)
            setOnClickListener { action() }
        }
    private fun toast(s: String) = Toast.makeText(this,s,Toast.LENGTH_SHORT).show()
    private fun input(hintText: String, value: String = "", password: Boolean = false) = EditText(this).apply {
        hint = hintText
        setText(value)
        isSingleLine = true
        textSize = 15f
        setTextColor(ink)
        setHintTextColor(dim)
        background = round(if (dark) color("#293D58") else color("#EAF1FB"),12)
        pad(12,8)
        if (password) inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
    }
    private fun selected(s: String, active: Boolean, action: () -> Unit) = button(s,active,action).apply {
        textSize = 14f
        if (!active) { background = null; setTextColor(dim) }
    }
    private fun render() {
        status = null
        val root = box()
        root.background = GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,
            if (dark) intArrayOf(color("#122843"),color("#0B1525")) else intArrayOf(color("#DFEDFF"),color("#F4F7FD")))
        root.setOnApplyWindowInsetsListener { view, insets ->
            view.setPadding(dp(20),insets.systemWindowInsetTop+dp(12),dp(20),insets.systemWindowInsetBottom+dp(16))
            insets
        }
        window.decorView.systemUiVisibility = if (dark) 0 else View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
        val bar = box(true)
        bar.add(ImageView(this).apply { setImageResource(R.drawable.icon) },32,32)
        bar.add(label(if (settings) "  映程设置" else "  映程",21,ink,true),48,0,1f)
        bar.add(button(if (settings) "完成" else "设备与设置") { settings = !settings; render() }.apply { background = null },48,96)
        root.add(bar)
        if (settings) {
            val content = box()
            renderSettings(content)
            root.add(ScrollView(this).apply { addView(content) },0,-1,1f)
        } else renderHome(root)
        setContentView(root)
        root.requestApplyInsets()
    }

    private fun renderHome(root: LinearLayout) {
        val db = Data.records(this)
        val tasks = db.tasks()
        val goals = db.active("longTasks").sortedBy { it.getString("end") }
        val today = tasks.filter { it.due().toLocalDate() == date }
        val remaining = tasks.filter { !it.done() }
        val count = remaining.count { it.due().toLocalDate() <= date }
        val pct = db.percent(today.count { it.done() }, today.size)
        val hero = box(true)
        hero.pad(20,16)
        hero.background = GradientDrawable(GradientDrawable.Orientation.TL_BR,
            intArrayOf(color("#205ADE"),color("#104198"),color("#116978"))).apply { cornerRadius = dp(24).toFloat() }
        val info = box()
        info.add(label(date.format(DateTimeFormatter.ofPattern("M月d日   EEEE", Locale.CHINA)),14,color("#DFEBFF")))
        info.add(label(if (count > 0) "待办  $count 项" else "今日已清空",26,Color.WHITE,true),top=8)
        info.add(label("今日完成  ${today.count { it.done() }} / ${today.size}",14,color("#E5F2FF")),top=8)
        hero.add(info,-2,0,1f)
        hero.add(object : View(this) {
            override fun onDraw(canvas: Canvas) {
                val p = Paint(Paint.ANTI_ALIAS_FLAG)
                p.color = 0x40ffffff
                p.style = Paint.Style.STROKE
                p.strokeWidth = dp(7).toFloat()
                p.strokeCap = Paint.Cap.ROUND
                val d = dp(6).toFloat()
                val r = RectF(d,d,width-d,height-d)
                canvas.drawOval(r,p)
                p.color = color("#8AF1DD")
                if (pct > 0) canvas.drawArc(r,-90f,pct*3.6f,false,p)
                p.color = Color.WHITE
                p.style = Paint.Style.FILL
                p.textAlign = Paint.Align.CENTER
                p.isFakeBoldText = true
                p.textSize = dp(19).toFloat()
                canvas.drawText("$pct%",width/2f,height/2f-(p.descent()+p.ascent())/2,p)
            }
        }.apply { contentDescription = "今日进度 $pct%" },84,84)
        root.add(hero,top=16)
        val tabs = box(true)
        tabs.pad(4)
        tabs.background = round(sheet,20)
        listOf("任务","长期规划","已完成").forEachIndexed { index, name ->
            tabs.add(selected(name,tab==index) { tab=index;render() },44,0,1f)
        }
        root.add(tabs,top=20)
        val list = box()
        fun section(s: String) = list.add(label(s,13,dim,true),top=16)
        fun row(t: JSONObject, goal: Boolean) {
            val name = t.getString(if (goal) "name" else "title")
            val card = box(true)
            card.background = round(sheet)
            card.pad(4,12)
            val check = label(if (t.done()) "✓" else "○",25,blue).apply {
                gravity = Gravity.CENTER
                contentDescription = (if (t.done()) "恢复" else "完成") + name
                setOnClickListener {
                    Data.change(this@MainActivity) { model ->
                        val kind = if (goal) "longTasks" else "shortTasks"
                        val live = model.active(kind).find { it.getString("id")==t.getString("id") }
                        if (live != null) model.put(kind,live.getString("id"),live.put("completed",!t.done()))
                    }
                    render()
                }
            }
            card.add(check,48,48)
            val text = box()
            text.add(label(name,16,ink,true).apply { maxLines=3 })
            if (goal) {
                val linked = tasks.filter { it.optString("longTaskId") == t.getString("id") }
                val end = LocalDate.parse(t.getString("end"))
                val start = LocalDate.parse(t.getString("start"))
                val days = end.toEpochDay()-start.toEpochDay()+1
                val percent = if (t.done()) 100 else Math.round((date.toEpochDay()-start.toEpochDay()+LocalTime.now().toSecondOfDay()/86400.0)*100/days).toInt().coerceIn(0,100)
                text.add(label("$end 截止  ·  关联 ${linked.count { it.done() }}/${linked.size}  ·  $percent%",12,dim),top=8)
                text.add(ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal).apply { progress=percent },8,top=4)
            } else {
                val linked = goals.find { it.getString("id")==t.optString("longTaskId") }?.optString("name")
                val late = !t.done() && t.due().toInstant() < Instant.now()
                val due = t.due().format(DateTimeFormatter.ofPattern(if(t.due().toLocalDate()==date) "HH:mm" else "MM/dd HH:mm"))
                val priority = listOf("", "常规", "重要", "紧急", "立即")[t.getInt("priority")]
                text.add(label((if (late) "逾期  " else "") + due + "  ·  " + (linked ?: priority),13,if (late) color("#D25B46") else dim),top=6)
            }
            card.add(text,-2,0,1f)
            card.add(label("›",22,dim).apply { gravity=Gravity.CENTER },44,32)
            card.setOnClickListener { edit(goal,t) }
            list.add(card,top=8)
        }
        if (tab == 0) {
            for ((key,group) in remaining.groupBy { if (it.due().toLocalDate() > date) "接下来" else "今天与逾期" }) {
                section(key)
                group.forEach { row(it,false) }
            }
        } else {
            if (tab==2) tasks.filter { it.done() }.forEach { row(it,false) }
            goals.filter { it.done() == (tab==2) }.forEach { row(it,true) }
        }
        if (list.childCount==0) {
            list.add(label(listOf("从一件小事开始","给目标定个日期","还没有完成记录")[tab],19,ink,true).apply {gravity=Gravity.CENTER},40,top=60)
            list.add(label(listOf("添加任务，再把它关联到长期规划","新建长期规划，查看时间和任务进度","勾选任务或规划后，在这里回顾")[tab],14,dim).apply {gravity=Gravity.CENTER},36)
        }
        root.add(ScrollView(this).apply { addView(list) },0,-1,1f)
        val footer = box(true)
        footer.add(button("专注") { focus() },52,88)
        footer.add(View(this),1,12)
        footer.add(button(if (tab==1) "＋  新建长期规划" else "＋  新建任务",true) { edit(tab==1) },52,0,1f)
        root.add(footer,top=12)
    }

private fun edit(goal: Boolean, old: JSONObject? = null) {
        val kind = if (goal) "longTasks" else "shortTasks"
        val key = if (goal) "name" else "title"
        val form = box()
        form.pad(20,12)
        val title = input(if (goal) "规划名称" else "要做什么？",old?.getString(key) ?: "")
        form.add(title,52)
        var start = if (goal && old!=null) LocalDate.parse(old.getString("start")) else date
        var end = if (goal) old?.let { LocalDate.parse(it.getString("end")) } ?: date.plusDays(30)
            else old?.due()?.toLocalDate() ?: date
        var time = if (goal) LocalTime.NOON else old?.due()?.toLocalTime() ?: LocalTime.of(23,59)
        fun pickDay(label: String, first: Boolean) {
            val day = button("$label   " + (if (first) start else end)) {}
            day.setOnClickListener {
                val value = if (first) start else end
                DatePickerDialog(this, dialogStyle, { _, y, m, d ->
                    val picked = LocalDate.of(y,m+1,d)
                    if (first) start=picked else end=picked
                    day.text = "$label   $picked"
                },value.year,value.monthValue-1,value.dayOfMonth).show()
            }
            form.add(day,48,top=8)
        }
        if (goal) pickDay("开始日期",true)
        pickDay("截止日期",false)
        val goals = Data.records(this).active("longTasks")
        var linked = goals.indexOfFirst { it.getString("id")==old?.optString("longTaskId") }
        var priority = old?.optInt("priority",1) ?: 1
        if (!goal) {
            val clock = button("截止时间   " + time.toString().take(5)) {}
            clock.setOnClickListener {
                TimePickerDialog(this, dialogStyle,{ _,h,m -> time=LocalTime.of(h,m);clock.text="截止时间   $time" },time.hour,time.minute,true).show()
            }
            form.add(clock,48,top=8)
            val labels = arrayOf("常规","重要","紧急","立即处理")
            val rank = button("优先级   " + labels[priority-1]) {}
            rank.setOnClickListener {
                AlertDialog.Builder(this, dialogStyle).setItems(labels) { _, n -> priority=n+1;rank.text="优先级   " + labels[n] }.show()
            }
            form.add(rank,48,top=8)
            val names = arrayOf("不关联") + goals.map { it.getString("name") }
            val link = button(if (linked>=0) names[linked+1] else "关联长期规划") {}
            link.setOnClickListener {
                AlertDialog.Builder(this, dialogStyle).setTitle("关联长期规划").setItems(names) { _, n -> linked=n-1;link.text=names[n] }.show()
            }
            form.add(link,48,top=8)
        }
        val caption = (if (old == null) "新建" else "编辑") + if (goal) "长期规划" else "任务"
        val builder = AlertDialog.Builder(this, dialogStyle).setTitle(caption).setView(ScrollView(this).apply { addView(form) })
            .setNegativeButton("取消",null).setPositiveButton("保存",null)
        if (old!=null) builder.setNeutralButton("删除") { _,_ ->
            AlertDialog.Builder(this, dialogStyle).setTitle("删除这条记录？").setMessage("同步后其他设备也会删除此记录。")
                .setNegativeButton("取消",null).setPositiveButton("删除") { _,_ ->
                    Data.change(this) { db ->
                        val id = old.getString("id")
                        db.put(kind,id,null)
                        if (goal) db.tasks().filter { it.optString("longTaskId")==id }.forEach {
                            db.put("shortTasks",it.getString("id"),it.put("longTaskId",JSONObject.NULL))
                        }
                    }
                    render()
                }.show()
        }
        val modal = builder.create()
        dialog = modal
        modal.setOnDismissListener { dialog=null;render() }
        modal.show()
        modal.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
            val text = title.text.toString().trim()
            if (text.isEmpty() || text.length>240) { title.error="请输入 1 至 240 个字符";return@setOnClickListener }
            if (goal && start>end) { toast("截止日期不能早于开始日期");return@setOnClickListener }
            try {
                Data.change(this) { db ->
                    val id = old?.getString("id") ?: UUID.randomUUID().toString()
                    val current = db.active(kind).find { it.getString("id")==id }
                    if (old!=null && current==null) error("记录已在其他设备删除")
                    val row = (current ?: JSONObject().put("completed",false)).put("id",id).put(key,text)
                    if (goal) row.put("start",start.toString()).put("end",end.toString()).put("progressMode","time").put("progress",0)
                    else {
                        val created = Instant.now().toString()
                        val planDate = end.toString().replace("-","")
                        val plans = db.active("shortPlans")
                        val existing = plans.find { it.getString("id")==old?.optString("planId") }
                        val custom = existing != null && existing.getString("name") != old?.due()?.toLocalDate().toString()+" 计划"
                        val plan = if (custom) existing else plans.find { it.getString("name") == "$end 计划" && it.getString("planDate")==planDate }
                        val planId = plan?.getString("id") ?: UUID.randomUUID().toString()
                        if (plan == null) db.put("shortPlans",planId,JSONObject().put("id",planId).put("name","$end 计划")
                            .put("planDate",planDate).put("createdAt",created))
                        row.put("planId",planId).put("planDate",planDate).put("priority",priority)
                            .put("dueAt",end.atTime(time).atZone(ZoneId.systemDefault()).toInstant().toString())
                            .put("createdAt",old?.optString("createdAt") ?: created)
                            .put("longTaskId",goals.getOrNull(linked)?.getString("id") ?: JSONObject.NULL)
                    }
                    db.put(kind,id,row)
                }
                if (old==null) tab=if (goal) 1 else 0
                modal.dismiss()
            } catch (e: Exception) { toast(e.message ?: "保存失败") }
        }
    }

    private fun focus() {
        val panel = box()
        panel.pad(24)
        val readout = label("",40,blue,true).apply { gravity=Gravity.CENTER }
        panel.add(readout,88)
        val modal = AlertDialog.Builder(this, dialogStyle).setTitle("专注计时").setView(panel).setNegativeButton("返回",null).create()
        var end = prefs.getLong("focus",0)
        val start = button("",true) {}
        panel.add(start,48)
        val tick = object : Runnable {
            override fun run() {
                val left = ((end-System.currentTimeMillis()+999)/1000).coerceAtLeast(0)
                readout.text=if (left==0L) "25:00" else String.format(Locale.ROOT,"%02d:%02d",left/60,left%60)
                start.text=if (left==0L) "开始专注" else "结束计时"
                handler.postDelayed(this,1000)
            }
        }
        start.setOnClickListener {
            end=if (end>System.currentTimeMillis()) 0L else System.currentTimeMillis()+1500000
            prefs.edit().putLong("focus",end).apply()
            Alerts.schedule(this)
            handler.removeCallbacks(tick)
            tick.run()
        }
        modal.setOnDismissListener { handler.removeCallbacks(tick) }
        modal.show()
        tick.run()
    }

    private fun renderSettings(body: LinearLayout) {
        fun heading(s: String) = body.add(label(s,16,ink,true),top=20)
        heading("设备同步")
        var cloud = Data.user(this).isNotEmpty()
        val modes = box(true)
        body.add(modes,top=12)
        val server = input("",Data.config(this))
        val account = input("WebDAV 账号",Data.user(this))
        val code = input("",password=true)
        val hint = label("",13,dim)
        body.add(hint,top=12)
        body.add(server,48,top=12)
        body.add(account,48,top=8)
        body.add(code,48,top=8)
        val lan = selected("局域网直连",!cloud) {}
        val dav = selected("WebDAV / NAS",cloud) {}
        modes.add(lan,44,0,1f)
        modes.add(dav,44,0,1f)
        fun update() {
            server.hint = if (cloud) "https://nas.example/dav/plans/" else "电脑局域网 IP"
            account.visibility = if (cloud) View.VISIBLE else View.GONE
            code.hint = if (cloud) "应用密码" else "32 位配对码"
            hint.text = if (cloud) "两端填写同一 HTTPS 私有目录，需支持 ETag。保存后停止直连。"
                else "连接同一 Wi-Fi，在映程电脑版的设置中开启设备同步。输入电脑地址和配对码。"
            listOf(lan,dav).forEachIndexed { n,v ->
                val active = (n==1)==cloud
                v.background=round(if (active) accent else sheet,14)
                v.setTextColor(if (active) Color.WHITE else dim)
            }
        }
        fun mode(value: Boolean) {
            if (cloud!=value) { cloud=value;server.setText("");code.setText("");update() }
        }
        lan.setOnClickListener { mode(false) }
        dav.setOnClickListener { mode(true) }
        update()
        body.add(button("保存并连接",true) {
            val url = server.text.toString().trim()
            val user = if (cloud) account.text.toString().trim() else ""
            val secret = code.text.toString().let { if(cloud) it else it.replace(" ","").trim() }
            if (cloud && (!url.startsWith("https://") || user.isEmpty() || secret.isEmpty())) toast("请填写 HTTPS 目录、账号和应用密码")
            else if (!cloud && (!url.matches(Regex("""(10|192\.168|172\.(1[6-9]|2[0-9]|3[01]))\.[0-9.]+""")) ||
                    !secret.matches(Regex("[0-9a-fA-F]{32}")))) toast("请核对局域网地址与配对码")
            else runCatching { Data.configure(this,url,user,secret); code.setText(""); render() }.onFailure {toast("保存失败，请检查系统密钥服务")}
        },48,top=12)
        status = label(Data.message(this),13,dim)
        body.add(status!!,top=8)
        if (Data.config(this).isNotEmpty()) {
            val actions = box(true)
            actions.add(button("立即同步") { status?.text="正在同步…";Data.sync(this) },44,0,1f)
            actions.add(button("断开并清除凭据") { Data.configure(this,"","","");render() },44,0,1f)
            body.add(actions,top=8)
        }
        heading("桌面组件")
        body.add(label("选择尺寸添加，或在桌面小部件中搜索「映程」。",13,dim),top=8)
        val pins = box(true)
        listOf(Mini::class.java,Today::class.java,Board::class.java).forEachIndexed { n,clazz ->
            pins.add(button(listOf("2 × 2","4 × 2","4 × 4")[n]) {
                val manager = AppWidgetManager.getInstance(this)
                if (!manager.isRequestPinAppWidgetSupported || !manager.requestPinAppWidget(ComponentName(this,clazz),null,null))
                    toast("请长按桌面，从小部件列表添加映程")
            },48,0,1f)
        }
        body.add(pins,top=8)
        val opacity = label("玻璃不透明度  ${prefs.getInt("opacity",54)}%",14)
        body.add(opacity,top=12)
        body.add(SeekBar(this).apply {
            min=12;max=92;progress=prefs.getInt("opacity",54)
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(s:SeekBar,p:Int,fromUser:Boolean) { opacity.text="玻璃不透明度  $p%" }
                override fun onStartTrackingTouch(s:SeekBar) {}
                override fun onStopTrackingTouch(s:SeekBar) { prefs.edit().putInt("opacity",s.progress).apply();Widgets.refresh(this@MainActivity) }
            })
        },44)
        val light = prefs.getInt("ink",Color.WHITE)==Color.WHITE
        body.add(button(if(light) "组件文字  ·  白色     切换到深色" else "组件文字  ·  深色     切换到白色") {
            prefs.edit().putInt("ink",if(light) color("#10284A") else Color.WHITE).apply()
            Widgets.refresh(this);render()
        },48)
        body.add(button(if (dark) "切换浅色外观" else "切换深色外观") {
            prefs.edit().putBoolean("dark",!dark).apply();render()
        },48,top=12)
        body.add(label("映程 2.5.0    本机离线可用",12,dim).apply {gravity=Gravity.CENTER},48)
    }
}
