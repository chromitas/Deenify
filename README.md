# Deenify v9

This version makes section-to-section page fades slower (850ms) while preserving the existing navy-and-gold theme, buttons, loading screen, and app features.

Open `index.html` in a browser to preview. For PWA installation and service-worker features, serve the folder from localhost or an HTTPS host.


### Altrincham Mosque timetable note
The first launch is prefilled with the mosque times published for 23 December 2026 (Fajr 06:45/07:15; Sunrise 08:24; Dhuhr 12:09/13:15; Asr 13:39/13:44; Maghrib 15:54/15:54; Isha 17:09/20:00). This is a dated starting timetable, not automatic daily synchronisation. Check the mosque website and update it in Settings each day.


Version 13: prayer completion controls are empty circular buttons that animate a tick when selected. Prayer times still require a verified daily source; this version does not claim automatic daily mosque-timetable syncing.


## v14 update
The next-Salah progress bar fills gradually as the time moves from the previous prayer beginning to the next prayer beginning. The countdown refreshes every second. This visual progress indicator uses the prayer times currently saved in Settings; it does not itself download or refresh the mosque timetable.


Version 1.15 update: Home screen shows the Gregorian date on the left and Hijri date on the right, both bold. Daily and next-Salah progress bars are thicker, and the next-Salah countdown displays hours, minutes and seconds. The Hijri date is calculated using the browser calendar implementation and may differ by a day from local moon-sighting announcements.


Version 1.16: improved Gregorian date contrast, removed the duplicated AH suffix, and fixed date formatting to use the Europe/London calendar day. The Hijri date uses the Umm al-Qura calendar and may differ by one day from local moon-sighting announcements.


Version v1.17 adds a 12-week Salah consistency heatmap in the Salah section. Each day is shaded according to the number of the five daily prayers marked as prayed (0–5). The heatmap uses the locally saved prayer-tracking history on this device.


Deenify v1.22: smoother Qibla compass animation using time-based circular interpolation and animation-frame rendering.
