const $ = (id) => document.getElementById(id);

const state = {
  mode: "dual",
  hostPeer: null,
  guestPeer: null,
  conn: null,
  localStream: null,
  guestStream: null,
  hostRecorder: null,
  guestRecorder: null,
  currentSingleUrl: null,
  currentFrontUrl: null,
  currentSideUrl: null,
  landmarker: null,
  samples: [],
  marks: [],
  frameStep: 1 / 30,
  processing: false
};

// CAMBIO DE PESTAÑAS

function showPanel(name) {
  document.querySelectorAll(".tab").forEach(button => {
    button.classList.toggle("active", button.dataset.panel === name);
  });

  document.querySelectorAll(".panel").forEach(panel => {
    panel.classList.toggle("active", panel.id === `panel-${name}`);
  });
}

document.querySelectorAll(".tab").forEach(button => {
  button.addEventListener("click", () => showPanel(button.dataset.panel));
});

// CAMBIO DE MODALIDAD

document.querySelectorAll(".mode-card").forEach(button => {
  button.addEventListener("click", () => {
    state.mode = button.dataset.mode;

    document.querySelectorAll(".mode-card").forEach(card => {
      card.classList.toggle("selected", card === button);
    });

    document.querySelectorAll(".mode-content").forEach(content => {
      content.classList.add("hidden");
    });

    $(`mode-${state.mode}`).classList.remove("hidden");
  });
});

function setStatus(id, message) {
  $(id).textContent = message;
}

// CÁMARAS

async function getCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error(
      "No se puede acceder a la cámara. Abre la aplicación mediante HTTPS."
    );
  }

  return navigator.mediaDevices.getUserMedia({
    video: {
      width: { ideal: 1280 },
      height: { ideal: 720 }
    },
    audio: true
  });
}

function stopStream(stream) {
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
  }
}

$("startHostCamera").addEventListener("click", async () => {
  try {
    state.localStream = await getCamera();
    $("localVideo").srcObject = state.localStream;
    setStatus("hostStatus", "Cámara principal activa.");
  } catch (error) {
    alert(error.message);
  }
});

$("stopHostCamera").addEventListener("click", () => {
  stopStream(state.localStream);
  state.localStream = null;
  $("localVideo").srcObject = null;
  setStatus("hostStatus", "Cámara apagada.");
});

$("startGuestCamera").addEventListener("click", async () => {
  try {
    state.guestStream = await getCamera();
    $("remoteVideo").srcObject = state.guestStream;
    setStatus("guestStatus", "Cámara del segundo dispositivo activa.");
  } catch (error) {
    alert(error.message);
  }
});

$("stopGuestCamera").addEventListener("click", () => {
  stopStream(state.guestStream);
  state.guestStream = null;
  $("remoteVideo").srcObject = null;
  setStatus("guestStatus", "Cámara apagada.");
});

// CONEXIÓN ENTRE DISPOSITIVOS

function randomCode() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);

  return "BK-" + Array.from(bytes, value =>
    value.toString(16).padStart(2, "0")
  ).join("").toUpperCase();
}

$("createSession").addEventListener("click", () => {
  if (!window.Peer) {
    alert("No se pudo cargar PeerJS. Revisa tu conexión a internet.");
    return;
  }

  if (state.hostPeer) {
    state.hostPeer.destroy();
  }

  const code = randomCode();

  setStatus("hostStatus", "Conectando con el servicio de conexión…");

  const peer = new Peer(code);
  state.hostPeer = peer;

  peer.on("open", id => {
    $("hostCode").textContent = id;
    $("hostCodeWrap").classList.remove("hidden");

    setStatus(
      "hostStatus",
      "Código activo. Esperando al segundo dispositivo."
    );
  });

  peer.on("connection", connection => {
    if (state.conn) {
      connection.close();
      return;
    }

    state.conn = connection;

    connection.on("open", () => {
      setStatus(
        "hostStatus",
        "Segundo dispositivo conectado."
      );
    });

    connection.on("data", message => {
      if (message?.type === "guest-ready") {
        setStatus("hostStatus", "Segundo dispositivo listo.");
      }
    });

    connection.on("close", () => {
      state.conn = null;
      setStatus("hostStatus", "El segundo dispositivo se desconectó.");
    });
  });

  peer.on("call", call => {
    if (!state.localStream) {
      call.close();
      setStatus(
        "hostStatus",
        "Activa la cámara principal antes de conectar el segundo dispositivo."
      );
      return;
    }

    call.answer(state.localStream);

    call.on("stream", remoteStream => {
      $("remoteVideo").srcObject = remoteStream;
      setStatus("hostStatus", "Conexión de video establecida.");
    });
  });

  peer.on("error", error => {
    setStatus(
      "hostStatus",
      "Error de conexión: " + error.type
    );
  });
});

// UNIR SEGUNDO DISPOSITIVO

$("joinSession").addEventListener("click", () => {
  if (!window.Peer) {
    alert("No se pudo cargar PeerJS.");
    return;
  }

  const code = $("joinCode").value.trim().toUpperCase();

  if (!/^BK-[A-F0-9]{12}$/.test(code)) {
    alert("Revisa el código de sesión.");
    return;
  }

  if (!state.guestStream) {
    alert("Primero activa la cámara de este dispositivo.");
    return;
  }

  if (state.guestPeer) {
    state.guestPeer.destroy();
  }

  const peer = new Peer();
  state.guestPeer = peer;

  setStatus("guestStatus", "Conectando a la sesión…");

  peer.on("open", () => {
    const connection = peer.connect(code, { reliable: true });
    state.conn = connection;

    connection.on("open", () => {
      connection.send({ type: "guest-ready" });
      setStatus("guestStatus", "Conectado a la sesión.");
    });

    connection.on("data", message => {
      if (message?.type === "start") {
        startLocalRecording("guest");
      }

      if (message?.type === "stop") {
        stopLocalRecording("guest");
      }
    });

    connection.on("close", () => {
      setStatus("guestStatus", "Se cerró la conexión.");
    });

    const call = peer.call(code, state.guestStream);

    if (call) {
      call.on("stream", remoteStream => {
        $("remoteVideo").srcObject = remoteStream;
        setStatus("guestStatus", "Video del dispositivo principal recibido.");
      });

      call.on("error", error => {
        setStatus("guestStatus", "Error de video: " + error.message);
      });
    }
  });

  peer.on("error", error => {
    setStatus(
      "guestStatus",
      "No se pudo unir a la sesión: " + error.type
    );
  });
});

// GRABACIÓN

function startLocalRecording(which) {
  const stream = which === "host"
    ? state.localStream
    : state.guestStream;

  if (!stream) return;

  const chunks = [];

  let mimeType = "video/webm";

  if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")) {
    mimeType = "video/webm;codecs=vp9,opus";
  } else if (MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")) {
    mimeType = "video/webm;codecs=vp8,opus";
  }

  try {
    const recorder = new MediaRecorder(stream, { mimeType });

    recorder.ondataavailable = event => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, {
        type: recorder.mimeType || "video/webm"
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `biokinetic_${which}_${Date.now()}.webm`;
      link.click();

      setTimeout(() => URL.revokeObjectURL(url), 30000);
    };

    recorder.start(500);

    if (which === "host") {
      state.hostRecorder = recorder;
    } else {
      state.guestRecorder = recorder;
    }

  } catch (error) {
    alert("No se pudo iniciar la grabación: " + error.message);
  }
}

function stopLocalRecording(which) {
  const recorder = which === "host"
    ? state.hostRecorder
    : state.guestRecorder;

  if (recorder && recorder.state !== "inactive") {
    recorder.stop();
  }
}

$("startRecording").addEventListener("click", () => {
  if (!state.localStream || !state.conn?.open) {
    alert("Activa la cámara y espera a que el segundo dispositivo se conecte.");
    return;
  }

  startLocalRecording("host");
  state.conn.send({ type: "start" });

  $("startRecording").disabled = true;
  $("stopRecording").disabled = false;
});

$("stopRecording").addEventListener("click", () => {
  stopLocalRecording("host");

  if (state.conn?.open) {
    state.conn.send({ type: "stop" });
  }

  $("startRecording").disabled = false;
  $("stopRecording").disabled = true;
});

// ACTUALIZAR DISPONIBILIDAD DEL BOTÓN

setInterval(() => {
  $("startRecording").disabled =
    !(state.localStream && state.conn?.open);
}, 1000);

// CARGA DE VIDEOS

function setVideoFromInput(inputId, videoId, stateKey) {
  $(inputId).addEventListener("change", () => {
    const file = $(inputId).files?.[0];

    if (!file) return;

    if (state[stateKey]) {
      URL.revokeObjectURL(state[stateKey]);
    }

    state[stateKey] = URL.createObjectURL(file);

    $(videoId).src = state[stateKey];
    $(videoId).load();
  });
}

setVideoFromInput("frontFile", "frontPreview", "currentFrontUrl");
setVideoFromInput("sideFile", "sidePreview", "currentSideUrl");
setVideoFromInput("singleFile", "singlePreview", "currentSingleUrl");

// SELECCIÓN DEL VIDEO PARA ANALIZAR

function chooseAnalysisVideo() {
  const source = $("analysisSource").value;

  if (source === "front" && state.currentFrontUrl) {
    return state.currentFrontUrl;
  }

  if (source === "side" && state.currentSideUrl) {
    return state.currentSideUrl;
  }

  if (source === "single" && state.currentSingleUrl) {
    return state.currentSingleUrl;
  }

  return null;
}

$("analysisSource").addEventListener("change", () => {
  const url = chooseAnalysisVideo();

  if (url) {
    $("analysisVideo").src = url;
    $("analysisVideo").load();
  }
});

// CARGAR MEDIAPIPE

$("loadPose").addEventListener("click", async () => {
  const url = chooseAnalysisVideo();

  if (!url) {
    alert("Primero carga un video en la pestaña Captura.");
    return;
  }

  $("analysisVideo").src = url;
  $("analysisVideo").load();

  setStatus("analysisStatus", "Cargando modelo de detección…");

  try {
    if (!state.landmarker) {
      const {
        FilesetResolver,
        PoseLandmarker
      } = await import(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14"
      );

      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
      );

      state.landmarker = await PoseLandmarker.createFromOptions(
        vision,
        {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numPoses: 1
        }
      );
    }

    setStatus(
      "analysisStatus",
      "Modelo listo. Puedes procesar el video."
    );

    let button = $("processVideo");

    if (!button) {
      button = document.createElement("button");
      button.id = "processVideo";
      button.className = "primary";
      button.textContent = "Procesar video";

      button.addEventListener("click", processVideo);

      $("analysisStatus").after(button);
    }

  } catch (error) {
    console.error(error);

    setStatus(
      "analysisStatus",
      "No se pudo cargar MediaPipe. Comprueba internet e inténtalo nuevamente."
    );
  }
});

// CÁLCULOS DE ÁNGULOS

function angle(a, b, c) {
  const v1 = [a.x - b.x, a.y - b.y];
  const v2 = [c.x - b.x, c.y - b.y];

  const dot =
    v1[0] * v2[0] +
    v1[1] * v2[1];

  const m1 = Math.hypot(...v1);
  const m2 = Math.hypot(...v2);

  if (!m1 || !m2) return null;

  const value = Math.max(
    -1,
    Math.min(1, dot / (m1 * m2))
  );

  return Math.acos(value) * 180 / Math.PI;
}

function trunkTilt(landmarks) {
  const shoulders = {
    x: (landmarks[11].x + landmarks[12].x) / 2,
    y: (landmarks[11].y + landmarks[12].y) / 2
  };

  const hips = {
    x: (landmarks[23].x + landmarks[24].x) / 2,
    y: (landmarks[23].y + landmarks[24].y) / 2
  };

  const dx = shoulders.x - hips.x;
  const dy = hips.y - shoulders.y;

  return Math.atan2(dx, dy) * 180 / Math.PI;
}

// PROCESAMIENTO DEL VIDEO

async function processVideo() {
  const video = $("analysisVideo");

  if (
    !state.landmarker ||
    !video.duration ||
    !Number.isFinite(video.duration)
  ) {
    alert("Espera a que el video termine de cargar.");
    return;
  }

  if (state.processing) return;

  state.processing = true;
  state.samples = [];

  $("processVideo").disabled = true;

  setStatus("analysisStatus", "Procesando video…");

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const interval = 0.12;
  let time = 0;

  try {
    while (time < video.duration) {

      await new Promise(resolve => {
        video.currentTime = time;

        const wait = () => {
          if (video.seeking) {
            requestAnimationFrame(wait);
          } else {
            resolve();
          }
        };

        requestAnimationFrame(wait);
      });

      context.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const timestamp = Math.max(
        1,
        Math.round(time * 1000)
      );

      const result = state.landmarker.detectForVideo(
        canvas,
        timestamp
      );

      const landmarks = result.landmarks?.[0];

      if (landmarks) {
        const visibility = Math.min(
          ...[11,12,13,14,15,16,23,24].map(
            index => landmarks[index].visibility ?? 0
          )
        );

        const shoulder =
          landmarks[11].visibility > landmarks[12].visibility
            ? 11
            : 12;

        const elbow = shoulder === 11 ? 13 : 14;
        const wrist = shoulder === 11 ? 15 : 16;

        const elbowAngle = angle(
          landmarks[shoulder],
          landmarks[elbow],
          landmarks[wrist]
        );

        state.samples.push({
          time: Number(time.toFixed(3)),
          trunk: Number(trunkTilt(landmarks).toFixed(2)),
          elbow: elbowAngle === null
            ? null
            : Number(elbowAngle.toFixed(2)),
          visibility: Number(visibility.toFixed(3))
        });

      } else {
        state.samples.push({
          time: Number(time.toFixed(3)),
          trunk: null,
          elbow: null,
          visibility: 0
        });
      }

      time += interval;

      setStatus(
        "analysisStatus",
        `Procesando video… ${Math.min(
          100,
          Math.round(time / video.duration * 100)
        )}%`
      );
    }

    drawPlot();
    updateMetrics();

    $("exportCsv").disabled = state.samples.length === 0;

    setStatus(
      "analysisStatus",
      `Listo: ${state.samples.length} muestras exploratorias.`
    );

  } catch (error) {
    console.error(error);

    setStatus(
      "analysisStatus",
      "Ocurrió un error al analizar el video."
    );

  } finally {
    state.processing = false;
    $("processVideo").disabled = false;
  }
}

// ACTUALIZAR VALORES

function updateMetrics() {
  const samples = state.samples.filter(
    sample => sample.trunk !== null
  );

  if (!samples.length) return;

  const last = samples[samples.length - 1];

  $("trunkMetric").textContent =
    last.trunk.toFixed(1) + "°";

  $("elbowMetric").textContent =
    last.elbow === null
      ? "—"
      : last.elbow.toFixed(1) + "°";

  $("visibilityMetric").textContent =
    (last.visibility * 100).toFixed(0) + "%";
}

// GRÁFICO

function drawPlot() {
  const canvas = $("plot");
  const context = canvas.getContext("2d");

  const width = canvas.width;
  const height = canvas.height;

  context.clearRect(0, 0, width, height);

  context.strokeStyle = "#e4eded";
  context.lineWidth = 1;

  for (let i = 0; i < 5; i++) {
    const y = 25 + i * (height - 55) / 4;

    context.beginPath();
    context.moveTo(45, y);
    context.lineTo(width - 15, y);
    context.stroke();
  }

  const values = state.samples.filter(
    sample => sample.trunk !== null
  );

  if (!values.length) return;

  const maxTime = values[values.length - 1].time || 1;

  const allValues = values
    .map(sample => sample.trunk)
    .filter(Number.isFinite);

  const min = Math.min(...allValues) - 5;
  const max = Math.max(...allValues) + 5;

  const x = time =>
    45 + (time / maxTime) * (width - 65);

  const y = value =>
    20 + (max - value) / (max - min) * (height - 55);

  context.strokeStyle = "#207f86";
  context.lineWidth = 2;
  context.beginPath();

  values.forEach((sample, index) => {
    if (sample.trunk === null) return;

    if (index === 0) {
      context.moveTo(x(sample.time), y(sample.trunk));
    } else {
      context.lineTo(x(sample.time), y(sample.trunk));
    }
  });

  context.stroke();

  context.fillStyle = "#207f86";
  context.font = "12px sans-serif";
  context.fillText("Inclinación del tronco (°)", 50, 15);

  context.fillStyle = "#7b9295";
  context.fillText("Tiempo (s)", width - 90, height - 8);

  $("plotNote").textContent =
    "La línea muestra la inclinación estimada del tronco.";
}

// CONTROL DE CUADROS

$("prevFrame").addEventListener("click", () => {
  const video = $("analysisVideo");

  video.currentTime = Math.max(
    0,
    video.currentTime - state.frameStep
  );
});

$("nextFrame").addEventListener("click", () => {
  const video = $("analysisVideo");

  video.currentTime = Math.min(
    video.duration || 0,
    video.currentTime + state.frameStep
  );
});

// MARCAS MANUALES

$("markTime").addEventListener("click", () => {
  const video = $("analysisVideo");

  if (!Number.isFinite(video.currentTime)) return;

  state.marks.push(Number(video.currentTime.toFixed(3)));

  $("markerList").textContent =
    "Marcas manuales: " +
    state.marks.map((time, index) =>
      `${index + 1}: ${time}s`
    ).join(" · ");
});

// EXPORTAR CSV

$("exportCsv").addEventListener("click", () => {
  const header =
    "tiempo_s,inclinacion_tronco_grados,angulo_codo_grados,visibilidad_minima\n";

  const rows = state.samples.map(sample => [
    sample.time,
    sample.trunk ?? "",
    sample.elbow ?? "",
    sample.visibility
  ].join(",")).join("\n");

  downloadText(
    header + rows,
    "biokinetic_lab_datos.csv",
    "text/csv"
  );
});

function downloadText(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
