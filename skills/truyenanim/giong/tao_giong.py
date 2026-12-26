"""Đọc việc từ job.json, ghi mỗi câu một tệp âm thanh. Chạy trong venv có vieneu hoặc edge-tts.

job.json: {"may": "vieneu" | "edge", "cau": [{"chu": "...", "giong": "...", "ra": "tep.wav"}]}
"""
import json
import os
import sys


def vieneu(cau):
    import numpy as np
    import soundfile
    from vieneu import Vieneu

    tts = Vieneu()
    for c in cau:
        am = np.asarray(tts.infer(c["chu"], voice=tts.get_preset_voice(c["giong"])), dtype="float32").squeeze()
        tam = c["ra"] + ".tam.wav"
        soundfile.write(tam, am, 48000)
        os.replace(tam, c["ra"])
        print("xong", c["chu"][:50], file=sys.stderr, flush=True)


def edge(cau):
    import asyncio

    import edge_tts

    async def chay():
        for c in cau:
            tam = c["ra"] + ".tam"
            await edge_tts.Communicate(c["chu"], c["giong"]).save(tam)
            os.replace(tam, c["ra"])
            print("xong", c["chu"][:50], file=sys.stderr, flush=True)

    asyncio.run(chay())


if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as f:
        viec = json.load(f)
    {"vieneu": vieneu, "edge": edge}[viec["may"]](viec["cau"])
