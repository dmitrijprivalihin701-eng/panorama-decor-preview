from array import array
from functools import lru_cache
import math
import sys
import wave

RATE = 32000
duration = float(sys.argv[1])
output = sys.argv[2]
beat = 60 / 76
mix = array('f', [0.0]) * math.ceil(duration * RATE)

@lru_cache(maxsize=64)
def tone(midi_note, seconds, bass):
    frequency = 440 * 2 ** ((midi_note - 69) / 12)
    sample_count = round(seconds * RATE)
    result = array('f')
    decay = 1.2 if bass else 2.0
    for i in range(sample_count):
        t = i / RATE
        phase = math.tau * frequency * t
        envelope = min(1.0, t / .026) * math.exp(-decay * t) * min(1.0, (seconds - t) / .32)
        color = (.74 * math.sin(phase)
                 + .19 * math.sin(2.003 * phase) * math.exp(-t)
                 + .07 * math.sin(3.008 * phase) * math.exp(-3 * t))
        result.append(color * envelope)
    return result

def play(note, start, seconds, volume, bass=False):
    offset = round(start * RATE)
    samples = tone(note, seconds, bass)
    for i in range(min(len(samples), len(mix) - offset)):
        mix[offset + i] += volume * samples[i]

chords = [
    (45, (57, 60, 64, 71)), (41, (57, 60, 64, 69)),
    (48, (55, 60, 64, 67)), (43, (55, 59, 62, 69)),
    (45, (57, 60, 64, 72)), (41, (57, 60, 65, 69)),
    (50, (57, 60, 65, 69)), (43, (55, 59, 62, 67)),
]
melody = [
    (76, 72), (69, 72), (76, 79), (74, 71),
    (72, 76), (77, 76), (74, 72), (71, 74),
]
for bar in range(math.ceil(duration / (4 * beat))):
    start = bar * 4 * beat
    low, chord = chords[bar % len(chords)]
    play(low, start, 3.1, .085, bass=True)
    for step, i in enumerate((0, 2, 1, 3, 0, 2, 1, 3)):
        play(chord[i], start + step * beat / 2, 1.8, .075 if step % 2 == 0 else .058)
    if bar % 8 != 0:
        a, b = melody[bar % len(melody)]
        play(a, start + beat, 2.35, .065)
        play(b, start + beat * 2.67, 1.75, .052)

pcm = array('h')
delay = round(.027 * RATE)
for i, dry in enumerate(mix):
    t = i / RATE
    fade = min(1, t / 1.65, (duration - t) / 4.5)
    early = mix[i - delay] if i >= delay else 0
    late = mix[i - delay * 3] if i >= delay * 3 else 0
    pcm.append(round(32767 * fade * (dry + .13 * early + .07 * late)))
    pcm.append(round(32767 * fade * (dry + .08 * early + .12 * late)))
if sys.byteorder != 'little':
    pcm.byteswap()
with wave.open(output, 'wb') as track:
    track.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
    track.writeframes(pcm.tobytes())
