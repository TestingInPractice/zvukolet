#!/usr/bin/env python3
"""Generate placeholder SVG images and WAV audio for KidsPhoneAzbuka (33 letters)."""

import os, wave, math, struct, random

LETTERS = list("абвгдеёжзийклмнопрстуфхцчшщъыьэюя")
OUT_IMAGES = "/Users/halapinvv/Documents/Agents/KidsPhoneAzbuka/public/images"
OUT_AUDIO = "/Users/halapinvv/Documents/Agents/KidsPhoneAzbuka/public/audio"

# Calm palette cycling: 6 colors
PALETTE = [
    ("#5B8FB9", "#C5D9E8"),  # soft blue
    ("#6B9E7A", "#C8E0D0"),  # sage green
    ("#9B7DB5", "#D9CCE8"),  # lavender
    ("#5FA8A8", "#C4E0E0"),  # teal
    ("#B88A9B", "#E8D5DE"),  # dusty rose
    ("#C49A6C", "#E8D8C4"),  # warm sand
]

def gen_svg(letter, idx):
    bg, fg = PALETTE[idx % len(PALETTE)]
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <rect width="120" height="120" rx="20" fill="{bg}"/>
  <text x="60" y="78" text-anchor="middle" font-family="Arial,sans-serif" font-size="56" font-weight="bold" fill="{fg}">{letter}</text>
</svg>'''

def gen_wav(path, freq, duration=0.15, volume=0.6):
    sample_rate = 8000
    n_samples = int(sample_rate * duration)
    # envelope: quick attack, sustain, quick release
    attack = int(n_samples * 0.05)
    release = int(n_samples * 0.1)
    sustain = n_samples - attack - release
    samples = []
    for i in range(n_samples):
        t = i / sample_rate
        val = math.sin(2 * math.pi * freq * t) * volume
        # envelope
        if i < attack:
            val *= i / attack
        elif i >= attack + sustain:
            val *= (n_samples - i) / release
        samples.append(int(val * 32767))
    with wave.open(path, 'w') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sample_rate)
        w.writeframes(struct.pack('<' + 'h' * n_samples, *samples))

def main():
    os.makedirs(OUT_IMAGES, exist_ok=True)
    os.makedirs(OUT_AUDIO, exist_ok=True)

    for idx, letter in enumerate(LETTERS):
        # SVG
        svg = gen_svg(letter, idx)
        with open(os.path.join(OUT_IMAGES, f"{letter}.svg"), "w", encoding="utf-8") as f:
            f.write(svg)

        # WAVs: letter (higher), rhyme (mid), melody (lower)
        base_freq = 440 + (idx % 7) * 60  # 440..800 Hz spread
        gen_wav(os.path.join(OUT_AUDIO, f"letter-{letter}.wav"), base_freq, 0.15, 0.6)
        gen_wav(os.path.join(OUT_AUDIO, f"rhyme-{letter}.wav"), base_freq * 0.75, 0.18, 0.5)
        gen_wav(os.path.join(OUT_AUDIO, f"melody-{letter}.wav"), base_freq * 0.55, 0.20, 0.4)

    print(f"Done: {len(LETTERS)} SVGs + {len(LETTERS)*3} WAVs")

if __name__ == "__main__":
    main()