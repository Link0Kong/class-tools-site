fun main(args: Array<String>) {
    args.getOrNull(2)?.let { file ->
        val previous = requireNotNull(parseBatch(File(file).readText()))
        val time = Instant.parse(previous.generatedAt).toEpochMilli()
        check(previous.validAt(time))
        val seen = previous.card.items.associate { it.id to time }
        check(previous.card.pick(false, seen, time, seen.keys.first(), 42) != null)
        check(!previous.validAt(Instant.parse(previous.expiresAt).toEpochMilli()))
    }
    val raws = File(args[0]).readLines()
    val batches = raws.map { raw -> requireNotNull(parseBatch(raw)).also { b ->
        check(raw.toByteArray().size <= 65536)
        check(b.card.items.all { it.url == null || homeCreditUrl(it.url) != null })
        check(!b.validAt(Instant.parse(b.expiresAt).toEpochMilli()))
    } }
    val first = Instant.parse(batches.first().generatedAt).toEpochMilli()
    val sid = "9999"
    File(args[1]).bufferedWriter().use { out ->
        for (english in listOf(true, false)) for (stress in listOf(false, true)) {
            var history = mapOf<String, Long>()
            var previous: String? = null
            var cached: HomePhraseBatch? = null
            var refresh = 0
            for (window in 0 until 84) {
                val times = ((0 until 120 step 10) + (if (stress) (1..119 step 3).toList() else listOf(3, 37, 65, 99))).distinct().sorted()
                for (minute in times) {
                    val now = first + (window * 120L + minute) * 60000
                    if (minute == 3 || minute == 65) {
                        // Cold reopening restores the on-disk ID -> timestamp map.
                        history = NetJson.decodeFromString<Map<String, Long>>(NetJson.encodeToString(history))
                        previous = history.maxByOrNull { it.value }?.key
                    } else if (minute % 10 != 0) refresh++
                    val idx = window * 4 + minute / 30
                    val failed = window == 7 && (minute == 30 || minute == 65)
                    val batch = if (failed) cached?.takeIf { it.validAt(now) } else batches[idx]
                    cached = batch
                    val seed = (sid.hashCode() * 31 + now.hashCode()) * 31 + refresh
                    val pick = batch?.card?.pick(english, history, now, previous, seed)
                    if (pick != null) {
                        check(english || !pick.group.startsWith("ENGLISH_"))
                        previous = pick.id
                        history = (history + (pick.id to now)).toList().sortedByDescending { it.second }.take(160).toMap()
                    }
                    out.write(listOf(english,stress,window,minute,pick?.id ?: "-",if(failed) "offline" else "online").joinToString("\t")+"\n")
                }
            }
        }
    }
}
