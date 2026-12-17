#!/usr/bin/env python3
"""Compare two real captures. Strict by default; optional size normalization is logged."""
import argparse
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops, ImageFont, ImageOps, ImageStat


def area(value):
    try:
        l, t, r, b = (int(x) for x in value.split(","))
    except (TypeError, ValueError) as err:
        raise argparse.ArgumentTypeError("use LEFT,TOP,RIGHT,BOTTOM") from err
    if l < 0 or t < 0 or r <= l or b <= t:
        raise argparse.ArgumentTypeError("invalid crop rectangle")
    return l, t, r, b


def load(path, crop):
    with Image.open(path) as source:
        im = ImageOps.exif_transpose(source).convert("RGB")
    original_size = im.size
    if crop is not None:
        if crop[2] > im.width or crop[3] > im.height:
            raise ValueError(f"{path}: crop extends outside {im.size}")
        im = im.crop(crop)
    return im, {"filename": path.name, "decoded_size": original_size, "crop": crop, "used_size": im.size}


def normalize(ref, game, width):
    # Permit at most one output pixel of proportional rounding, not content fitting.
    heights = [round(im.height * width / im.width) for im in (ref, game)]
    if abs(heights[0] - heights[1]) > 1:
        raise ValueError(f"Aspect ratios differ: expected normalized heights {heights} at width {width}. "
                         "Match the actual viewport first or provide explicit documented crops.")
    result = []
    for im, h in zip((ref, game), heights):
        scaled = im if im.size == (width, h) else im.resize((width, h), Image.Resampling.LANCZOS)
        result.append(scaled.crop((0, 0, width, min(heights))))
    return result, heights


def compare(ref, game):
    diff = ImageChops.difference(ref, game)
    channels = diff.split()
    peak = ImageChops.lighter(ImageChops.lighter(channels[0], channels[1]), channels[2])
    hist = peak.histogram()
    pixel_count = ref.width * ref.height
    mean_abs_rgb = sum(ImageStat.Stat(diff).mean) / 3
    palette = []
    for i in range(256):
        # Zero diff = black. Red/orange marks visible changes; brightest pixels go white.
        palette.extend((min(255, i*4), min(255, max(0, i*3-70)), min(255, max(0, i*4-485))))
    # Replace color-quantization with exact monotone indices 0..255.
    heat = Image.frombytes("P", peak.size, peak.tobytes())
    heat.putpalette(palette)
    stats = {"pixels": pixel_count, "identical_pixels": hist[0],
             "identical_fraction": round(hist[0]/pixel_count, 6),
             "mean_absolute_rgb_error_0_to_255": round(mean_abs_rgb, 3),
             "fraction_with_any_channel_delta_over_24": round(sum(hist[25:])/pixel_count, 6)}
    return heat.convert("RGB"), stats


def board(ref, game, title, outfile):
    w, h = ref.size
    pad = max(10, w//30)
    head = max(72, w//6)
    sheet = Image.new("RGB", (2*w+3*pad, h+head+pad), "#101316")
    draw = ImageDraw.Draw(sheet)
    def font(size):
        try:
            return ImageFont.truetype("DejaVuSans.ttf", size)
        except OSError:
            return ImageFont.load_default()
    draw.text((pad, pad//2), title, fill="#fafafa", font=font(max(14, min(40, w//20))))
    for i, (caption, im) in enumerate((("Referência enviada", ref), ("Captura do protótipo", game))):
        x = pad+i*(w+pad)
        draw.text((x, head//2), caption, fill="#bfcbd2", font=font(max(12, min(36,w//25))))
        sheet.paste(im, (x, head))
    sheet.save(outfile)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("reference", type=Path)
    p.add_argument("game", type=Path)
    p.add_argument("output", type=Path, help="destination directory for images and JSON")
    p.add_argument("--title", default="Footliga Manager")
    p.add_argument("--ref-crop", type=area)
    p.add_argument("--game-crop", type=area)
    p.add_argument("--width", type=int, help="normalize both images to this pixel width, preserving aspect")
    args = p.parse_args()
    try:
        ref, ref_info = load(args.reference,args.ref_crop)
        game, game_info = load(args.game,args.game_crop)
        heights = None
        if args.width is not None:
            if args.width < 16 or args.width > 4096:
                raise ValueError("choose a comparison width between 16 and 4096")
            (ref, game), heights = normalize(ref, game, args.width)
        elif ref.size != game.size:
            raise ValueError(f"Raw sizes differ: {ref.size} vs. {game.size}. Match viewport, or use --width.")
    except (ValueError,OSError) as err:
        p.error(str(err))
    heat, stats = compare(ref, game)
    args.output.mkdir(parents=True, exist_ok=True)
    board(ref,game,args.title,args.output/"comparison.png")
    heat.save(args.output/"difference.png")
    report={"reference":ref_info, "game":game_info, "requested_width": args.width,
            "height_after_scaling_before_roundoff_trim": heights,
            "compared_size":ref.size, **stats,
            "note":"RGB differences include photographic art, text, compression, and antialiasing. Not a perceptual similarity score."}
    (args.output/"metrics.json").write_text(json.dumps(report, indent=2, ensure_ascii=False)+"\n",encoding="utf8")
    print(json.dumps(report, ensure_ascii=False))


if __name__=="__main__":
    main()
