package dev.yingcheng

import org.json.JSONObject

fun main(args: Array<String>) {
    val model = runCatching { Class.forName("dev.yingcheng.Records") }.getOrNull()
    check(model != null) { "Missing offline task and widget model" }
    val make = model.getConstructor(String::class.java, String::class.java)
    val phone = make.newInstance("", "phone")
    val edit = model.getMethod("put", String::class.java, String::class.java, JSONObject::class.java)
    val merge = model.getMethod("merge", String::class.java)
    val active = model.getMethod("active", String::class.java)
    fun tasks(db: Any) = active.invoke(db, "shortTasks") as List<*>
    val task = JSONObject("""{"id":"a","title":"拍照","dueAt":"2026-12-01T12:30:00.000Z","createdAt":"2026-11-01T10:00:00.000Z","planId":"p","planDate":"20261201","priority":2,"completed":false}""")
    edit.invoke(phone, "shortTasks", "a", task)
    val snapshot = phone.toString()
    val laptop = make.newInstance(snapshot, "pc")
    check(tasks(laptop).size == 1)
    model.getMethod("complete", String::class.java).invoke(phone, "a")
    merge.invoke(laptop, phone.toString())
    check((tasks(laptop).first() as JSONObject).getBoolean("completed"))
    edit.invoke(laptop, "shortTasks", "a", null)
    merge.invoke(phone, laptop.toString())
    merge.invoke(phone, snapshot)
    check(tasks(phone).isEmpty()) { "Stale task resurrected" }
    check(runCatching { merge.invoke(phone, """{"version":2,"rows":[]}""") }.isFailure)
    check(runCatching { merge.invoke(phone, """{"version":1,"rows":[{"id":"b"}]}""") }.isFailure)
    check(tasks(phone).isEmpty())
    println("PASS Android offline task, widget completion, deletion and invalid payload checks")
    val percent = model.methods.firstOrNull { it.name == "percent" }
    check(percent != null && percent.invoke(phone, 2, 3) == 67 && percent.invoke(phone, 0, 0) == 0) {
        "App, desktop and widget must round 2/3 to 67%"
    }
    val transport = runCatching { Class.forName("dev.yingcheng.Transport") }.getOrNull()
    check(transport != null) { "Missing Android sync transport" }
    val exchange = transport.getMethod("exchange", String::class.java, String::class.java, String::class.java, String::class.java)
    fun send(address: String, user: String, secret: String, state: String) =
        exchange.invoke(null, address, user, secret, state) as String
    check(runCatching { send("http://nas.invalid", "u", "p", snapshot) }.isFailure)
    if (args.isNotEmpty()) {
        check(runCatching { send("127.0.0.1", "", "0".repeat(32), snapshot) }.isFailure)
        val response = send("127.0.0.1", "", args[0], snapshot)
        check(response.contains("电脑同步"))
        check(send(args[1], "u", "p", response).contains("云端目标"))
        println("PASS Kotlin and Node encrypted LAN plus WebDAV interoperability")
    }
}
