---
title: 'Restart WirePlumber when Linux audio vanishes'
date: 2026-12-03
link: https://pipewire.pages.freedesktop.org/wireplumber/
---

[WirePlumber](https://pipewire.pages.freedesktop.org/wireplumber/) is the session manager that sits on top of PipeWire. It tracks which audio devices exist and which profiles they offer. If it misses a device at boot, sound disappears even though the hardware is fine.

The symptom is a sound settings list that shows only "Dummy Output". Check the state first:

```bash
wpctl status
```

Suppose the Audio section lists nothing but the dummy sink. The sound card shows input profiles and no analog stereo output. That probably means WirePlumber failed to probe the card as it started. ALSA can still be healthy underneath: the jack is detected, nothing is muted, and nothing holds the device.

Restart only the session manager. It runs as a user service, so no root is needed:

```bash
systemctl --user restart wireplumber
```

The output profiles reappear. Apps that were already playing move to the real device without a restart.

On Nathan's desktop, sound died about two minutes after boot with only the dummy output listed. The restart brought the analog output back, and a game and a browser kept their streams.

If it keeps happening, check what holds the sound device before restarting:

```bash
fuser -v /dev/snd/*
```

One untested suspect is an app grabbing the ALSA device directly while WirePlumber probes it. Next time sound goes missing, run `wpctl status`, then the restart.
