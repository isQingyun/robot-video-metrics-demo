window.workbenchSampleResult = {
  "metric": "all",
  "mean": 0.9878993943718766,
  "configuration": {
    "implementation": "robot-video-metrics/ms-ssim-rgb-v1",
    "input": "RGB24 (PyAV/libswscale), normalized to [0,1]",
    "weights": [
      0.0448,
      0.2856,
      0.3001,
      0.2363,
      0.1333
    ],
    "window": 11,
    "sigma": 1.5,
    "k1": 0.01,
    "k2": 0.03,
    "min_side": 161,
    "pooling": "2x2 mean; odd axes zero-padded at leading edge",
    "aggregation": "arithmetic mean of per-view frame means",
    "pts": "relative to first frame; exact at equal time base, otherwise <=1 coarser tick capped at 1 ms",
    "decoder": "PyAV 19.0.2"
  },
  "views": {
    "head": {
      "frames": 8,
      "mean": 1.0,
      "median": 1.0,
      "p95": 1.0
    },
    "left_wrist": {
      "frames": 8,
      "mean": 0.9757476002886605,
      "median": 0.9763035115193043,
      "p95": 0.9768463806537501
    },
    "right_wrist": {
      "frames": 8,
      "mean": 0.9879505828269691,
      "median": 0.988147657878617,
      "p95": 0.9884114875091401
    }
  },
  "metrics": {
    "ms_ssim": {
      "metric": "ms_ssim",
      "unit": "1",
      "configuration": {
        "implementation": "robot-video-metrics/ms-ssim-rgb-v1",
        "input": "RGB24 (PyAV/libswscale), normalized to [0,1]",
        "weights": [
          0.0448,
          0.2856,
          0.3001,
          0.2363,
          0.1333
        ],
        "window": 11,
        "sigma": 1.5,
        "k1": 0.01,
        "k2": 0.03,
        "min_side": 161,
        "pooling": "2x2 mean; odd axes zero-padded at leading edge",
        "aggregation": "arithmetic mean of per-view frame means",
        "pts": "relative to first frame; exact at equal time base, otherwise <=1 coarser tick capped at 1 ms",
        "decoder": "PyAV 19.0.2"
      },
      "views": {
        "head": {
          "frames": 8,
          "valid_frames": 8,
          "status": "ok",
          "value": 1.0,
          "mean": 1.0,
          "median": 1.0,
          "p95": 1.0
        },
        "left_wrist": {
          "frames": 8,
          "valid_frames": 8,
          "status": "ok",
          "value": 0.9757476002886605,
          "mean": 0.9757476002886605,
          "median": 0.9763035115193043,
          "p95": 0.9768463806537501
        },
        "right_wrist": {
          "frames": 8,
          "valid_frames": 8,
          "status": "ok",
          "value": 0.9879505828269691,
          "mean": 0.9879505828269691,
          "median": 0.988147657878617,
          "p95": 0.9884114875091401
        }
      },
      "status": "ok",
      "value": 0.9878993943718766,
      "valid_frames": 24,
      "frames": 24
    },
    "psnr": {
      "metric": "psnr",
      "unit": "dB",
      "configuration": {
        "data_range": 1.0,
        "channels": "RGB24 normalized to [0,1]",
        "aggregation": "mean of all frame RGB MSEs, then -10*log10(MSE)"
      },
      "views": {
        "head": {
          "frames": 8,
          "valid_frames": 8,
          "status": "ok",
          "value": null,
          "perfect": true,
          "mse": 0.0
        },
        "left_wrist": {
          "frames": 8,
          "valid_frames": 8,
          "status": "ok",
          "value": 31.502971331678495,
          "perfect": false,
          "mse": 0.0007074615916548273
        },
        "right_wrist": {
          "frames": 8,
          "valid_frames": 8,
          "status": "ok",
          "value": 26.78942192804092,
          "perfect": false,
          "mse": 0.002094391213309134
        }
      },
      "status": "ok",
      "value": 30.2967593878456,
      "valid_frames": 24,
      "frames": 24,
      "perfect": false,
      "mse": 0.0009339509349879871
    },
    "ssim": {
      "metric": "ssim",
      "unit": "1",
      "configuration": {
        "window": 11,
        "sigma": 1.5,
        "k1": 0.01,
        "k2": 0.03,
        "data_range": 1.0,
        "channels": "RGB24 normalized to [0,1]; valid Gaussian windows",
        "aggregation": "mean of channels, then frames, then views"
      },
      "views": {
        "head": {
          "frames": 8,
          "valid_frames": 8,
          "status": "ok",
          "value": 1.0
        },
        "left_wrist": {
          "frames": 8,
          "valid_frames": 8,
          "status": "ok",
          "value": 0.9073022411470735
        },
        "right_wrist": {
          "frames": 8,
          "valid_frames": 8,
          "status": "ok",
          "value": 0.9102789216788113
        }
      },
      "status": "ok",
      "value": 0.9391937209419616,
      "valid_frames": 24,
      "frames": 24
    },
    "vsd": {
      "metric": "vsd",
      "unit": "px",
      "configuration": {
        "method": "OpenCV phaseCorrelate on equal-weight grayscale; odd DFT center corrected",
        "opencv_version": "4.14.0",
        "min_phase_response": 0.02,
        "aggregation": "max Euclidean displacement over reliable frames and views"
      },
      "views": {
        "head": {
          "frames": 8,
          "valid_frames": 8,
          "status": "ok",
          "value": 0.0
        },
        "left_wrist": {
          "frames": 8,
          "valid_frames": 8,
          "status": "ok",
          "value": 0.11483227565208445
        },
        "right_wrist": {
          "frames": 8,
          "valid_frames": 8,
          "status": "ok",
          "value": 0.08293180208264318
        }
      },
      "status": "ok",
      "value": 0.11483227565208445,
      "valid_frames": 24,
      "frames": 24
    },
    "mv_rolelocal": {
      "metric": "mv_rolelocal",
      "unit": "normalized RGB RMSE",
      "configuration": {
        "data_range": 1.0,
        "roi_radius_px": 12,
        "min_reference_std": 0.0001,
        "center": "round(width/2), round(height/2); ties round to even; exclusive x1/y1",
        "aggregation": "max RGB RMSE over eligible frames in the left and right wrist views"
      },
      "views": {
        "left_wrist": {
          "frames": 8,
          "valid_frames": 8,
          "status": "ok",
          "value": 0.021259419565085744,
          "width": 256,
          "height": 256,
          "roi": {
            "x0": 116,
            "y0": 116,
            "x1": 140,
            "y1": 140
          }
        },
        "right_wrist": {
          "frames": 8,
          "valid_frames": 8,
          "status": "ok",
          "value": 0.0025313616641878542,
          "width": 256,
          "height": 256,
          "roi": {
            "x0": 116,
            "y0": 116,
            "x1": 140,
            "y1": 140
          }
        }
      },
      "status": "ok",
      "value": 0.021259419565085744,
      "valid_frames": 16,
      "frames": 16
    }
  }
};
