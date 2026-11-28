---
title: "ZarrExtract"
status: "growing"
order: 13
summary: "ZarrExtract is a lightweight Python library for extracting points, time series and bounding boxes from large Zarr stores into Apache Arrow tables, and saving them as Parquet, CSV or Arrow files."
tech: ["Python", "Zarr", "OME-Zarr", "PyArrow", "Apache Parquet", "NumPy", "fsspec", "s3fs", "Amazon S3", "Poetry", "Pytest", "Ruff", "Mypy", "Sphinx", "Read the Docs", "Jupyter Notebook", "Google Colab", "Python Package Index (PyPI)", "GitLab", "GitHub Actions", "CI/CD", "Docker", "Git", "GitHub", "Microsoft Visual Studio Code (VS Code)", "Generative AI (GenAI)"]
docsUrl: "https://zarrextract.readthedocs.io"
packageUrl: "https://pypi.org/project/zarrextract/"
repoUrl: "https://gitlab.com/leehart3000/zarrextract"
mirrorUrl: "https://github.com/leehart3000/zarrextract"
repoIsPrivate: false
logo: "/logos/zarrextract.svg"
logoDark: "/logos/zarrextract-dark.svg"
screenshots:
  - "../../assets/screenshots/zarrextract-readthedocs-api.jpg"
  - "../../assets/screenshots/zarrextract-pypi.jpg"
---

ZarrExtract extracts small pieces of large Zarr stores, such as climate data or microscopy images, without loading the rest. It is a lighter alternative to Xarray for the common case where you only want a point, a time series or a bounding box, and it needs only `zarr`, `pyarrow` and `numpy`.

- `describe()` lists a store's arrays, dimensions and chunks without reading any data, and recognises OME-Zarr images, plates and wells
- `extract()` picks the nearest coordinate for a single value, or every value in a range, and returns an Arrow table with one row per value
- `write()` saves the result as Parquet, CSV or Arrow
- each result records where it came from: the store, the selection and the exact coordinates used
- it reads only the chunks it needs, from local files, Amazon S3 or a web server, and understands CF time units and calendars, including `360_day`

Demo notebooks, run in Google Colab, use real public datasets: CMIP6 climate projections, NASA's MUR sea surface temperatures, and OME-Zarr microscopy images from the Image Data Resource. The documentation, built with Sphinx and hosted on Read the Docs, includes a user guide, an API reference and benchmarks.

The code is type-checked with Mypy in strict mode, linted and formatted with Ruff, and tested with Pytest on Python 3.12, 3.13 and 3.14. Routine checks run on GitHub Actions on the GitHub mirror. Releases run on GitLab CI, which publishes to PyPI with Trusted Publishing.

ZarrExtract is free software under the BSD 3-Clause License.
