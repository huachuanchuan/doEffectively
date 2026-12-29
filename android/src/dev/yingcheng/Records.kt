package dev.yingcheng

import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDate

class Records(raw: String, private val author: String) {
    private val rows = sortedMapOf<String, JSONObject>()
    private val limits = mapOf("shortPlans" to 500, "shortTasks" to 5000, "longTasks" to 1000)
    private var stamp = 0L

    init { if (raw.isNotEmpty()) merge(raw) }

    fun percent(done: Int, total: Int) = if (total == 0) 0 else Math.round(done * 100f / total)

    fun active(kind: String): List<JSONObject> =
        rows.values.filter { it.getString("kind") == kind }.mapNotNull { it.optJSONObject("value") }

    fun put(kind: String, id: String, value: JSONObject?) {
        val next = JSONObject().put("kind", kind).put("id", id).put("value", value ?: JSONObject.NULL)
            .put("author", author).put("stamp", maxOf(System.currentTimeMillis(), stamp + 1))
        validate(next)
        if (value != null && rows["$kind/$id"]?.optJSONObject("value") == null)
            require(active(kind).size < limits.getValue(kind)) { "记录数已达上限" }
        rows["$kind/$id"] = next
        stamp = next.getLong("stamp")
    }

    fun complete(id: String) {
        val task = rows["shortTasks/$id"]?.optJSONObject("value") ?: return
        if (!task.optBoolean("completed")) put("shortTasks", id, task.put("completed", true))
    }

    private fun validate(r: JSONObject) {
        val kind = r.getString("kind")
        val id = r.getString("id")
        require(kind in limits && id.isNotBlank() && id.length <= 128 && r.getString("author").isNotBlank())
        require(r.getLong("stamp") in 0..System.currentTimeMillis() + 86400000L && r.has("value"))
        if (r.isNull("value")) return
        val v = r.getJSONObject("value")
        require(v.getString("id") == id)
        val title = v.getString(if (kind == "shortTasks") "title" else "name")
        require(title.isNotBlank() && title.length <= if (kind == "shortPlans") 160 else 240)
        if (kind == "longTasks") {
            require(LocalDate.parse(v.getString("start")) <= LocalDate.parse(v.getString("end")))
        } else {
            Instant.parse(v.getString("createdAt"))
            require(v.getString("planDate").matches(Regex("[0-9]{8}")))
            if (kind == "shortTasks") {
                Instant.parse(v.getString("dueAt"))
                require(v.getString("planId").isNotBlank() && v.getInt("priority") in 1..4)
            }
        }
    }

    fun merge(json: String) {
        val doc = JSONObject(json)
        require(doc.getInt("version") == 1)
        val list = doc.getJSONArray("rows")
        val next = rows.toSortedMap()
        for (i in 0 until list.length()) {
            val r = list.getJSONObject(i)
            validate(r)
            val key = r.getString("kind") + "/" + r.getString("id")
            val old = next[key]
            val time = r.getLong("stamp")
            if (old == null || time > old.getLong("stamp") ||
                (time == old.getLong("stamp") && r.getString("author") > old.getString("author"))) next[key] = r
        }
        for ((kind, max) in limits) require(next.values.count { it.getString("kind") == kind && !it.isNull("value") } <= max)
        rows.putAll(next)
        stamp = rows.values.maxOfOrNull { it.getLong("stamp") } ?: 0L
    }

    override fun toString() = JSONObject().put("version", 1).put("rows", JSONArray(rows.values)).toString()
}
