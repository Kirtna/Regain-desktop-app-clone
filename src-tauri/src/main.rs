// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

// Import the System, SystemExt, AND ProcessExt traits from the sysinfo crate
use sysinfo::{System, SystemExt, ProcessExt}; // <-- ADD ProcessExt HERE

// This is a Tauri command, which means we can call it from our JavaScript frontend.
#[tauri::command]
fn get_running_processes() -> Vec<String> {
    let mut sys = System::new_all();
    sys.refresh_processes();

    let mut process_names = Vec::new();

    for process in sys.processes().values() {
        // Now the .name() method will work correctly
        process_names.push(process.name().to_string());
    }

    process_names
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![get_running_processes])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}