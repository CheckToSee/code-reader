// Used by check_questions.py to print results, because Rust's standard library
// can't write JSON. Map keys are sorted so the output is the same every run.
#[allow(unused_imports)]
use std::collections::HashMap;

trait ToJson {
    fn to_json(&self) -> String;
}

macro_rules! print_as_is {
    ($($t:ty),*) => {
        $(impl ToJson for $t {
            fn to_json(&self) -> String {
                self.to_string()
            }
        })*
    };
}
print_as_is!(i32, i64, u32, u64, usize, bool);

impl ToJson for String {
    fn to_json(&self) -> String {
        format!("{:?}", self)
    }
}

impl<T: ToJson> ToJson for Vec<T> {
    fn to_json(&self) -> String {
        let items: Vec<String> = self.iter().map(|item| item.to_json()).collect();
        format!("[{}]", items.join(","))
    }
}

impl<T: ToJson, const N: usize> ToJson for [T; N] {
    fn to_json(&self) -> String {
        let items: Vec<String> = self.iter().map(|item| item.to_json()).collect();
        format!("[{}]", items.join(","))
    }
}

impl<T: ToJson> ToJson for Option<T> {
    fn to_json(&self) -> String {
        match self {
            Some(value) => value.to_json(),
            None => "null".to_string(),
        }
    }
}

impl<K: ToString + Ord, V: ToJson> ToJson for HashMap<K, V> {
    fn to_json(&self) -> String {
        let mut entries: Vec<(&K, &V)> = self.iter().collect();
        entries.sort_by_key(|(key, _)| *key);
        let entries: Vec<String> = entries
            .iter()
            .map(|(key, value)| format!("{:?}:{}", key.to_string(), value.to_json()))
            .collect();
        format!("{{{}}}", entries.join(","))
    }
}
