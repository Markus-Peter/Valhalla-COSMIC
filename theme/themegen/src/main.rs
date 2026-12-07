//! Turns the Valhalla theme builders into the files COSMIC reads:
//! the system default theme (dark + light) and two Constellations
//! ("Valhalla Dark", "Valhalla Light") for Settings → Appearance.
//! Usage: valhalla-themegen <dark.ron> <light.ron> <out-dir>; writes <out-dir>/cosmic/…
use cosmic_config::{Config, ConfigSet, CosmicConfigEntry};
use cosmic_theme::{
    DARK_THEME_BUILDER_ID, DARK_THEME_ID, LIGHT_THEME_BUILDER_ID, LIGHT_THEME_ID, Theme, ThemeBuilder,
};
use std::path::PathBuf;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let args: Vec<String> = std::env::args().collect();
    if args.len() != 4 {
        return Err("usage: valhalla-themegen <dark.ron> <light.ron> <out-dir>".into());
    }
    let out = PathBuf::from(&args[3]);
    let modes = [
        (&args[1], "valhalla-dark", DARK_THEME_BUILDER_ID, DARK_THEME_ID, true),
        (&args[2], "valhalla-light", LIGHT_THEME_BUILDER_ID, LIGHT_THEME_ID, false),
    ];
    for (file, slug, builder_id, theme_id, dark) in modes {
        let builder: ThemeBuilder = ron::from_str(&std::fs::read_to_string(file)?)?;
        let theme: Theme = builder.clone().build();
        if theme.is_dark != dark {
            return Err(format!("{file}: built theme has the wrong mode").into());
        }
        println!("{slug}: {}", theme.name);
        // System defaults (what a user without own settings sees)
        builder.write_entry(&Config::with_custom_path(builder_id, ThemeBuilder::VERSION, out.clone())?)?;
        theme.write_entry(&Config::with_custom_path(theme_id, Theme::VERSION, out.clone())?)?;
        // Constellation
        let id = format!("com.system76.CosmicThemeBundle.{slug}");
        builder.write_entry(&Config::with_custom_path(&format!("{id}.Builder"), ThemeBuilder::VERSION, out.clone())?)?;
        theme.write_entry(&Config::with_custom_path(&format!("{id}.Theme"), Theme::VERSION, out.clone())?)?;
        let package = Config::with_custom_path(&format!("{id}.Package"), 1, out.clone())?;
        package.set("package_id", &id)?;
        package.set("version", "1.0.0")?;
    }
    Ok(())
}
