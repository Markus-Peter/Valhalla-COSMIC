//! Turns the Valhalla theme builders into the files COSMIC reads.
//! Usage: valhalla-themegen <theme-dir> <out-dir>
//! Reads <theme-dir>/builders/themes.list – one "bundle:dark.ron:light.ron" per
//! line, paths relative to <theme-dir>. Every line becomes two Constellations
//! ("<bundle>-dark", "<bundle>-light") in Settings → Appearance; the first line
//! is also the system default theme. Writes <out-dir>/cosmic/…
use cosmic_config::{Config, ConfigSet, CosmicConfigEntry};
use cosmic_theme::{
    DARK_THEME_BUILDER_ID, DARK_THEME_ID, LIGHT_THEME_BUILDER_ID, LIGHT_THEME_ID, Theme, ThemeBuilder,
};
use std::path::PathBuf;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let args: Vec<String> = std::env::args().collect();
    if args.len() != 3 {
        return Err("usage: valhalla-themegen <theme-dir> <out-dir>".into());
    }
    let dir = PathBuf::from(&args[1]);
    let out = PathBuf::from(&args[2]);
    let list = std::fs::read_to_string(dir.join("builders/themes.list"))?;
    for (n, line) in list.lines().filter(|l| !l.trim().is_empty()).enumerate() {
        let parts: Vec<&str> = line.trim().split(':').collect();
        if parts.len() != 3 {
            return Err(format!("bad line in themes.list: {line}").into());
        }
        let modes = [
            (parts[1], "dark", DARK_THEME_BUILDER_ID, DARK_THEME_ID, true),
            (parts[2], "light", LIGHT_THEME_BUILDER_ID, LIGHT_THEME_ID, false),
        ];
        for (file, mode, builder_id, theme_id, dark) in modes {
            let builder: ThemeBuilder = ron::from_str(&std::fs::read_to_string(dir.join(file))?)?;
            let theme: Theme = builder.clone().build();
            if theme.is_dark != dark {
                return Err(format!("{file}: built theme has the wrong mode").into());
            }
            let slug = format!("{}-{mode}", parts[0]);
            println!("{slug}: {}", theme.name);
            if n == 0 {
                // System defaults (what a user without own settings sees)
                builder.write_entry(&Config::with_custom_path(builder_id, ThemeBuilder::VERSION, out.clone())?)?;
                theme.write_entry(&Config::with_custom_path(theme_id, Theme::VERSION, out.clone())?)?;
            }
            // Constellation
            let id = format!("com.system76.CosmicThemeBundle.{slug}");
            builder.write_entry(&Config::with_custom_path(&format!("{id}.Builder"), ThemeBuilder::VERSION, out.clone())?)?;
            theme.write_entry(&Config::with_custom_path(&format!("{id}.Theme"), Theme::VERSION, out.clone())?)?;
            let package = Config::with_custom_path(&format!("{id}.Package"), 1, out.clone())?;
            package.set("package_id", &id)?;
            package.set("version", "1.0.0")?;
        }
    }
    Ok(())
}
