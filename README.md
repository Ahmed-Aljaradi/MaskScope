# MaskScope · Face Mask Detection

MaskScope is a local Flask application that uses YOLOv8 and OpenCV to detect correctly worn masks, incorrectly worn masks, and faces without masks. It accepts images and videos, streams from the computer's webcam, and provides downloadable annotated results.

## Run locally

Use Python 3.12 for the tested setup. Run these commands from the project folder in PowerShell.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

Open [MaskScope](http://127.0.0.1:5000) and choose Image, Video, or Webcam. Browse or drop a file, run detection, and download the annotated result. On first launch the app downloads the trained weights into `model/best.pt`. If the download fails, place a trusted copy of the trained weights at that path and restart. The webcam route uses the camera connected to the machine running Flask.

Images accept JPG, JPEG, PNG, WEBP, and BMP. Videos accept MP4, AVI, MOV, and MKV. Video output is WebM with annotations and no audio track. You can download the annotated video after processing.

## Train a model

Place the YOLO dataset in `dataset/`, with `images/` and `labels/` inside each of `train/`, `valid/`, and `test/`. Use the class order in `data.yaml`. From the project folder, run `python train_yolo.py` inside the virtual environment on a machine with a compatible CUDA GPU. Use `python train_yolo.py --device cpu` to train on CPU. After training, copy the reported best checkpoint to `model/best.pt`.

## Project files

| Path | Purpose |
| --- | --- |
| `app.py` | Flask routes, model loading, detection, and downloads |
| `templates/index.html` | MaskScope interface and result markup |
| `static/css/style.css` | Responsive layout and visual styles |
| `static/js/script.js` | Tabs, file previews, and webcam controls |
| `train_yolo.py`, `data.yaml` | Optional training and dataset configuration |
| `requirements.txt`, `.gitignore` | Python dependencies and repository exclusions |

## Repository and credit

Git ignores model weights, training data, local environments, and runtime uploads and outputs. The app is intended for local use. Its development server and shared upload/output folders are unsuitable for a public multi-user deployment.

Original project by [Sahitya Patel](https://github.com/sahityapatell/FaceMaskDetection). The earlier README described the project as MIT-licensed, but the source copy did not include the license text. Confirm the upstream license before making the repository public.
