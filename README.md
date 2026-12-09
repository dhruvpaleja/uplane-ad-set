# Ad set for Uplane

A job sample by Dhruv Paleja for Uplane's remote Video Producer, Landing Page Designer and Static Ad Designer roles. Not Uplane's website or ads, and not affiliated with Uplane.

- Three static ads (message match, volume, proof) drawn on canvas in 1:1, 4:5 and 9:16, each saveable as a PNG, with Meta primary text and headline cut to what shows before "See more"
- A 15-second 9:16 video ad in five beats, rendered live, saveable as 1080x1920 WebM with an .srt captions file
- A matching landing-page first screen for each ad

All copy comes from uplane.com (read 10 Dec 2026). `kit/ads.js` holds the claims, hooks and timeline; `npm test` fails if an ad uses a percentage uplane.com doesn't publish, breaks Meta's length limits, or gives a video line less time than it takes to read at 15 characters a second.

```
npm install
npm test
npm run dev
```
