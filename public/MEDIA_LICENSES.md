# Media & License Registry — Royal Hajj & Umrah

All photography in this project uses commercially licensed, Creative Commons, or user-provided assets.
Images under a CC BY / CC BY-SA licence must keep their visible credit (the homepage hero shows it in the bottom-right corner).

## Homepage Hero Images (originals in `assets/hero-source/`, 3840px "4K" width)

| File Path | Subject | Author / Source | License |
| --- | --- | --- | --- |
| `assets/hero-source/makkah-4k.jpg` | Pilgrims around the Holy Kaaba, Masjid al-Haram | GusJuned — [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Kaaba,_Masjid_Al-Haram,_Mecca,_Saudi_Arabia_-_panoramio.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| `assets/hero-source/madinah-4k.jpg` | Green Dome, Al-Masjid an-Nabawi | TheHadiRahim — [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Wide_shot_of_the_Green_Dome_at_The_Prophet%27s_Mosque_(Al_Masjid-e-Nabawi).jpg) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `assets/hero-source/tawaf-4k.jpg` | Pilgrims performing Tawaf (Hajj 2025) | Saudi Press Agency — [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Pilgrims_begin_this_year%27s_Hajj_rituals_with_a_circumambulation_of_the_Kaaba_(2025).jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |

All three were resized to 3840px wide (JPEG quality 82). `npm run images:hero` turns them into the AVIF/WebP sizes in `public/images/hero/optimized/` that the site serves.

## Other Images

- `public/images/hero/makkah-poster.jpg`, `public/images/hero/madinah-poster.jpg`: Masjid al-Haram and Al-Masjid an-Nabawi photos used on package cards and the destinations section.
- `public/images/products/*`: Curated pilgrimage essentials studio photography.

## Removed

The hero background videos (`public/videos/`, ~179 MB) were removed in favour of the still images above to make the homepage load faster. They remain in git history if ever needed.
