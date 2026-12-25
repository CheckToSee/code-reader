// Used by check_questions.py to print results, because Java's standard library
// can't write JSON. Map keys are sorted so the output is the same every run.
// It is pasted below other code, so it can't have imports of its own.
class ToJson {
    static String write(Object value) {
        if (value instanceof String text) {
            return '"' + text.replace("\\", "\\\\").replace("\"", "\\\"") + '"';
        }
        if (value instanceof int[] numbers) {
            return write(java.util.Arrays.stream(numbers).boxed().toList());
        }
        if (value instanceof Object[] items) {
            return write(java.util.Arrays.asList(items));
        }
        if (value instanceof java.util.List<?> items) {
            var parts = new java.util.ArrayList<String>();
            for (Object item : items) {
                parts.add(write(item));
            }
            return "[" + String.join(",", parts) + "]";
        }
        if (value instanceof java.util.Map<?, ?> map) {
            var parts = new java.util.ArrayList<String>();
            for (var entry : new java.util.TreeMap<>(map).entrySet()) {
                parts.add(write(entry.getKey().toString()) + ":" + write(entry.getValue()));
            }
            return "{" + String.join(",", parts) + "}";
        }
        // Numbers, true, false and null already look the same in JSON.
        return String.valueOf(value);
    }
}
