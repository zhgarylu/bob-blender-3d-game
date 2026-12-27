"""Restore the selected original release assets to their episode directories."""
from pathlib import Path
from urllib.request import urlopen, Request
import argparse, json, hashlib, tempfile, shutil, sys, ssl, os
ROOT = Path(__file__).resolve().parents[1]
URL = "https://github.com/zhgarylu/bob-blender-3d-game/releases/download/v1.0.0/"
assets = json.loads((ROOT / "videos/manifest.json").read_text(encoding="utf-8"))

def download_context():
    # Some macOS Python.org installations have no OpenSSL trust store symlink.
    # Respect explicit CA settings and keep certificate and hostname checks enabled.
    paths = ssl.get_default_verify_paths()
    system_ca = Path("/etc/ssl/cert.pem")
    if (sys.platform == "darwin" and not paths.cafile and not paths.capath
            and "SSL_CERT_FILE" not in os.environ and "SSL_CERT_DIR" not in os.environ
            and system_ca.is_file()):
        return ssl.create_default_context(cafile=str(system_ca))
    return ssl.create_default_context()

def check(path, row):
    if path.stat().st_size != row["size"]:
        return False
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest() == row["sha256"]

def fetch(row, verify):
    path = ROOT / row["path"]
    if not path.resolve().is_relative_to((ROOT / "episodes").resolve()) or path.suffix != ".mp4":
        raise ValueError("Unexpected output path")
    if path.exists() or verify:
        if not path.is_file() or not check(path, row):
            raise ValueError(f"Missing or modified file, no overwrite: {path}")
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=path.parent) as tmp:
        data = Path(tmp) / "video"
        req = Request(URL + row["name"], headers={"User-Agent": "Moonfall-archive/1.0"})
        with urlopen(req, timeout=180, context=download_context()) as src, data.open("wb") as out:
            shutil.copyfileobj(src, out, 1024*1024)
        if not check(data, row):
            raise ValueError("Release file failed SHA-256 verification")
        data.replace(path)

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("prefix",nargs="*",help="File prefixes, for example 09 or 05-Shiyue-Clean")
    parser.add_argument("--verify",action="store_true",help="Check local files without downloading")
    opts=parser.parse_args()
    selected=[v for v in assets if not opts.prefix or v["name"].startswith(tuple(opts.prefix))]
    if not selected:
        parser.error("No matching assets")
    failed=0
    for row in selected:
        try:
            fetch(row,opts.verify)
            print("OK",row["path"])
        except (OSError,ValueError) as err:
            print("ERROR",row["name"],err,file=sys.stderr)
            failed+=1
    sys.exit(bool(failed))
