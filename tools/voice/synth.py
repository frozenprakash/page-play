"""Makes speech sound files with the Kokoro voice model.

The model is loaded once and then speaks every line in the job file,
which is much faster than starting the model again for each line.

Usage: python synth.py <model.onnx> <voices.bin> <jobs.json>

jobs.json looks like this:
  { "voice": "af_heart", "speed": 0.85, "lang": "en-us",
    "items": [ { "text": "Well done!", "out": "C:/temp/line-1.wav" } ] }
"""

import json
import sys

import kokoro_onnx
import numpy
import soundfile


def split_near_middle(text):
    """Splits a long text in two at the sentence end or space nearest its middle."""
    middle = len(text) // 2
    ends = [i + 1 for i, char in enumerate(text) if char in ".!?" and 0 < i < len(text) - 1]
    spaces = [i + 1 for i, char in enumerate(text) if char == " " and 0 < i < len(text) - 1]
    places = ends or spaces
    cut = min(places, key=lambda i: abs(i - middle)) if places else middle
    return text[:cut].strip(), text[cut:].strip()


def speak(model, text, settings):
    """Returns the samples for a text. A text too long for the model is spoken in two halves."""
    try:
        samples, rate = model.create(text, **settings)
        return samples, rate
    except IndexError:
        if len(text) < 40:
            raise
        first, second = split_near_middle(text)
        first_samples, rate = speak(model, first, settings)
        second_samples, _ = speak(model, second, settings)
        return numpy.concatenate([first_samples, second_samples]), rate


def main():
    model_path, voices_path, jobs_path = sys.argv[1:4]
    with open(jobs_path, encoding="utf-8") as handle:
        jobs = json.load(handle)
    settings = {"voice": jobs["voice"], "speed": jobs["speed"], "lang": jobs["lang"]}
    model = kokoro_onnx.Kokoro(model_path, voices_path)
    for item in jobs["items"]:
        samples, rate = speak(model, item["text"], settings)
        soundfile.write(item["out"], samples, rate)
    print(f"{len(jobs['items'])} lines spoken")


if __name__ == "__main__":
    main()
