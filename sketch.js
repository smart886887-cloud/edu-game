// 宣告全域變數：Three.js 場景、攝影機、渲染器與滑鼠射線工具
let scene;
let camera;
let renderer;
let raycaster;
let pointerNDC;

// 宣告相機球座標參數（右上方 45 度俯瞰視角）
let yaw = Math.PI / 4;
let pitch = Math.PI / 4.2;
let radius = 32;

// 宣告觀察目標點（福隆島嶼中心）
const target = new THREE.Vector3(2.2, 0.5, 1.2);

// 滑鼠拖曳與跟隨狀態
let isDragging = false;
let prevMouseX = 0;
let prevMouseY = 0;
let dragDistance = 0;
let followPlayer = false;

// 直接進入遊戲（移除開局角色設定視窗）
let gameStarted = true;
let isTransitioning = false;
let activeStageConfig = null;
let activeQuizStation = null;
let completedStageTasks = {};

const STAMP_STORAGE_KEY = 'fulong_completed_stamps_v1';

// 預設玩家設定值
const playerConfig = {
  nickname: '福隆旅人',
  shirtColor: 0xFF7043,
  hairColor: 0xFF4081,
  hasHat: true,
  hatColor: 0xFDD835,
  hasBackpack: true,
  hasPet: true,
  hasFishingRod: true
};

function loadSavedStamps() {
  try {
    const raw = localStorage.getItem(STAMP_STORAGE_KEY);
    if (!raw) return;
    const arr = JSON.parse(raw);
    if (Array.isArray(arr) && typeof completedStampIds !== 'undefined') {
      completedStampIds = new Set(arr);
      arr.forEach((id) => {
        if (typeof markStampStationCompleted === 'function') markStampStationCompleted(id);
      });
    }
  } catch (_) {}
}

function saveCompletedStamps() {
  try {
    if (typeof completedStampIds !== 'undefined') {
      localStorage.setItem(STAMP_STORAGE_KEY, JSON.stringify([...completedStampIds]));
    }
  } catch (_) {}
}

function showActionToast(msg) {
  const toast = document.getElementById('player-action-toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.style.opacity = '1';
  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => { toast.style.opacity = '0'; }, 3200);
}

function updateStampProgressUI() {
  const slotsContainer = document.getElementById('stamp-check-slots');
  const countText = document.getElementById('stamp-progress-count');
  const completeBanner = document.getElementById('stamp-complete-banner');
  if (!slotsContainer || !countText || !completeBanner) return;

  const list = Array.isArray(stampStations) ? stampStations : [];
  const total = list.length || 5;
  let solved = 0;

  slotsContainer.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const done = Boolean(list[i] && list[i].completed);
    if (done) solved += 1;

    const slot = document.createElement('div');
    slot.className = 'stamp-check-slot' + (done ? ' checked' : '');
    slot.title = list[i] ? list[i].title : `集章點 ${i + 1}`;
    slot.textContent = done ? '✓' : `${i + 1}`;
    slotsContainer.appendChild(slot);
  }

  countText.textContent = `${solved} / ${total}`;
  completeBanner.style.display = solved >= total && total > 0 ? 'block' : 'none';
  if (solved >= total && total > 0) {
    completeBanner.textContent = '🎉 恭喜完成全部 5 題福隆知識集章！';
  }
}

// 播放轉場動畫後進入指定建築關卡頁面（使用 station.jpg / beach.jpg / tunnel.jpg）
function enterBuildingStageWithTransition(stageCfg) {
  if (!stageCfg || isTransitioning) return;
  isTransitioning = true;
  activeStageConfig = stageCfg;

  const transitionEl = document.getElementById('stage-transition-overlay');
  const transTitle = document.getElementById('transition-stage-title');
  const transSub = document.getElementById('transition-stage-subtitle');

  transTitle.textContent = stageCfg.name;
  transSub.textContent = '正在切換場景…';

  transitionEl.classList.remove('leave');
  transitionEl.classList.add('active');

  setTimeout(() => {
    openBuildingStageModal(stageCfg);
    transitionEl.classList.add('leave');
    setTimeout(() => {
      transitionEl.classList.remove('active', 'leave');
      isTransitioning = false;
    }, 520);
  }, 680);
}

function openBuildingStageModal(stageCfg) {
  const modal = document.getElementById('building-stage-modal');
  const bgLayer = document.getElementById('stage-bg-image');
  const titleEl = document.getElementById('stage-modal-title');
  const subEl = document.getElementById('stage-modal-subtitle');
  const tasksEl = document.getElementById('stage-task-list');
  const badgeEl = document.getElementById('stage-file-badge');

  if (!modal || !bgLayer) return;

  titleEl.textContent = stageCfg.name;
  subEl.textContent = stageCfg.subtitle;
  badgeEl.textContent = `背景素材：${stageCfg.bgImage}`;

  bgLayer.style.backgroundImage = `${stageCfg.fallbackGradient}`;
  const testImg = new Image();
  testImg.onload = () => {
    bgLayer.style.backgroundImage = `url("${stageCfg.bgImage}")`;
  };
  testImg.src = stageCfg.bgImage;

  if (!completedStageTasks[stageCfg.id]) {
    completedStageTasks[stageCfg.id] = new Set();
  }
  const doneSet = completedStageTasks[stageCfg.id];

  tasksEl.innerHTML = '';
  stageCfg.tasks.forEach((taskText, idx) => {
    const row = document.createElement('button');
    row.type = 'button';
    const isDone = doneSet.has(idx);
    row.className = 'stage-task-btn' + (isDone ? ' done' : '');
    row.innerHTML = `<span>${isDone ? '✓' : '○'}</span><span>${taskText}</span>`;
    row.addEventListener('click', () => {
      if (doneSet.has(idx)) {
        doneSet.delete(idx);
      } else {
        doneSet.add(idx);
      }
      openBuildingStageModal(stageCfg);
    });
    tasksEl.appendChild(row);
  });

  modal.style.display = 'flex';
}

function closeBuildingStageModal() {
  const modal = document.getElementById('building-stage-modal');
  if (modal) modal.style.display = 'none';
  if (playerState) {
    playerState.stageCooldownTimer = 140;
  }
}

window.onPlayerTouchBuildingStage = function (portal) {
  if (!gameStarted || isTransitioning) return;
  const modal = document.getElementById('building-stage-modal');
  if (modal && modal.style.display === 'flex') return;
  enterBuildingStageWithTransition(portal);
};

function openQuizModal(station) {
  if (!station) return;
  if (station.completed) {
    showActionToast(`「${station.title}」已經答對並蓋上實心橘色印章囉！`);
    return;
  }

  activeQuizStation = station;
  const modal = document.getElementById('fulong-quiz-modal');
  const titleEl = document.getElementById('quiz-station-title');
  const questionEl = document.getElementById('quiz-question-text');
  const optionsEl = document.getElementById('quiz-options-box');
  const feedbackEl = document.getElementById('quiz-feedback-box');

  titleEl.textContent = `集章點：${station.title}`;
  questionEl.textContent = station.question;
  feedbackEl.textContent = '';
  feedbackEl.className = 'quiz-feedback';
  optionsEl.innerHTML = '';

  const labels = ['A', 'B', 'C', 'D'];
  station.options.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-option-btn';
    btn.textContent = `${labels[idx]}. ${optText}`;

    btn.addEventListener('click', () => {
      if (idx === station.answerIndex) {
        if (typeof markStampStationCompleted === 'function') {
          markStampStationCompleted(station.id);
        }
        saveCompletedStamps();
        updateStampProgressUI();

        feedbackEl.className = 'quiz-feedback correct';
        feedbackEl.textContent = '✓ 答對了！地點已更新為實心橘色圓圈，左上角已打勾！';
        optionsEl.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        btn.classList.add('is-correct');

        setTimeout(() => {
          closeQuizModal();
          showActionToast(`「${station.title}」集章成功（✓）！`);
        }, 850);
      } else {
        btn.classList.add('is-wrong');
        feedbackEl.className = 'quiz-feedback wrong';
        feedbackEl.textContent = '✗ 答錯了！再試試看其他選項吧！';
      }
    });

    optionsEl.appendChild(btn);
  });

  modal.style.display = 'flex';
}

function closeQuizModal() {
  activeQuizStation = null;
  const modal = document.getElementById('fulong-quiz-modal');
  if (modal) modal.style.display = 'none';
}

function triggerNearbyQuiz() {
  if (!gameStarted || typeof findNearbyStampStation !== 'function') return;
  const near = findNearbyStampStation(4.5);
  if (!near) {
    showActionToast('走到橘色集章圈附近（或直接點擊橘色圓圈）即可作答！');
    return;
  }
  openQuizModal(near);
}

// 建立 HUD、集章進度、轉場遮罩、關卡視窗與考題彈窗（已移除開局角色設定視窗）
function createHudAndModals() {
  if (document.getElementById('stamp-progress-panel')) return;

  const style = document.createElement('style');
  style.textContent = `
    #stamp-progress-panel {
      position: fixed; left: 14px; top: 14px; background: rgba(15, 23, 42, 0.86);
      color: #FFFFFF; border: 2px solid #FF6D00; border-radius: 14px; padding: 10px 14px;
      z-index: 150; font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif;
    }
    .stamp-progress-header {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      font-size: 13px; font-weight: 700; margin-bottom: 8px; color: #FFAB40;
    }
    #stamp-check-slots { display: flex; gap: 6px; }
    .stamp-check-slot {
      width: 28px; height: 28px; border-radius: 50%; border: 2px dashed #FF6D00;
      background: rgba(255, 109, 0, 0.12); color: #FFAB40; display: flex;
      align-items: center; justify-content: center; font-size: 14px; font-weight: 800;
    }
    .stamp-check-slot.checked { border: 2px solid #FF6D00; background: #FF6D00; color: #FFFFFF; }
    #stamp-complete-banner {
      display: none; margin-top: 8px; padding: 6px 10px; border-radius: 8px;
      background: linear-gradient(135deg, #FF6D00, #FF9100); color: #FFFFFF; font-size: 12px; font-weight: 800;
    }

    /* 關卡轉場動畫遮罩 */
    #stage-transition-overlay {
      position: fixed; inset: 0; z-index: 9800; pointer-events: none;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      background: radial-gradient(circle at center, #0ea5e9 0%, #0f172a 100%);
      opacity: 0; transform: scale(1.12);
      transition: opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
      font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif;
    }
    #stage-transition-overlay.active {
      pointer-events: auto; opacity: 1; transform: scale(1);
    }
    #stage-transition-overlay.leave {
      opacity: 0; transform: scale(0.94);
    }
    .transition-ring {
      width: 96px; height: 96px; border-radius: 50%;
      border: 5px solid rgba(255, 213, 79, 0.25); border-top-color: #FFD54F;
      animation: spinRing 0.85s linear infinite; margin-bottom: 18px;
    }
    @keyframes spinRing { to { transform: rotate(360deg); } }
    #transition-stage-title {
      color: #FFFFFF; font-size: 30px; font-weight: 900; letter-spacing: 2px;
      text-shadow: 0 6px 24px rgba(0, 0, 0, 0.45);
    }
    #transition-stage-subtitle { color: #FDE68A; font-size: 15px; margin-top: 6px; font-weight: 700; }

    /* 建築關卡全螢幕頁面 */
    #building-stage-modal {
      position: fixed; inset: 0; z-index: 9600; display: none;
      align-items: center; justify-content: center;
      font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif;
    }
    #stage-bg-image {
      position: absolute; inset: 0; background-size: cover; background-position: center;
      filter: brightness(0.62) saturate(1.12); transform: scale(1.03);
    }
    #stage-card {
      position: relative; z-index: 2; width: min(92vw, 560px);
      background: rgba(15, 23, 42, 0.84); backdrop-filter: blur(10px);
      color: #FFFFFF; border-radius: 24px; padding: 28px;
      border: 2px solid rgba(255, 213, 79, 0.75);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
    }
    #stage-file-badge {
      display: inline-block; padding: 4px 10px; border-radius: 999px;
      background: rgba(255, 255, 255, 0.16); font-size: 12px; color: #FDE68A; margin-bottom: 10px;
    }
    #stage-modal-title { margin: 0; font-size: 26px; font-weight: 900; }
    #stage-modal-subtitle { margin: 6px 0 18px; color: #CBD5E1; font-size: 14px; }
    #stage-task-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; }
    .stage-task-btn {
      display: flex; align-items: center; gap: 10px; width: 100%; text-align: left;
      padding: 12px 14px; border-radius: 12px; border: 1.5px solid rgba(255, 255, 255, 0.25);
      background: rgba(255, 255, 255, 0.08); color: #FFFFFF; font-size: 14px; font-weight: 700;
      cursor: pointer; transition: all 0.15s ease;
    }
    .stage-task-btn.done {
      border-color: #34D399; background: rgba(16, 185, 129, 0.25); color: #A7F3D0;
    }
    #exit-stage-btn {
      width: 100%; padding: 12px; border: none; border-radius: 12px;
      background: linear-gradient(135deg, #F59E0B, #EF4444); color: #FFFFFF;
      font-size: 15px; font-weight: 800; cursor: pointer;
    }

    /* 四選一考題 */
    #fulong-quiz-modal {
      position: fixed; inset: 0; background: rgba(10, 18, 36, 0.55);
      display: none; align-items: center; justify-content: center; z-index: 9500;
      font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif;
    }
    #fulong-quiz-card {
      width: min(92vw, 440px); background: #FFFDF8; color: #1E293B;
      border-radius: 18px; padding: 20px 22px; border: 3px solid #FF6D00;
    }
    #quiz-station-title { font-size: 13px; font-weight: 700; color: #E65100; margin-bottom: 4px; }
    #quiz-question-text { margin: 0 0 14px; font-size: 17px; font-weight: 800; color: #0F172A; }
    #quiz-options-box { display: flex; flex-direction: column; gap: 8px; }
    .quiz-option-btn {
      text-align: left; padding: 10px 14px; border-radius: 11px; border: 2px solid #CBD5E1;
      background: #FFFFFF; color: #1E293B; font-size: 14px; font-weight: 700; cursor: pointer;
    }
    .quiz-option-btn.is-correct { border-color: #2E7D32; background: #E8F5E9; color: #1B5E20; }
    .quiz-option-btn.is-wrong { border-color: #C62828; background: #FFEBEE; color: #B71C1C; }
    .quiz-feedback { margin-top: 12px; min-height: 22px; font-size: 14px; font-weight: 800; }
    .quiz-feedback.correct { color: #2E7D32; }
    .quiz-feedback.wrong { color: #D32F2F; }
    #close-quiz-btn {
      margin-top: 10px; width: 100%; padding: 8px 12px; border: none; border-radius: 10px;
      background: #E2E8F0; color: #334155; font-size: 13px; font-weight: 700; cursor: pointer;
    }
    #player-hud-tip {
      position: fixed; left: 14px; bottom: 14px; background: rgba(20, 28, 45, 0.78);
      color: #FFFFFF; padding: 8px 12px; border-radius: 10px; font-size: 12px;
      pointer-events: none; z-index: 100; font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif;
    }
    #player-action-bar {
      position: fixed; right: 14px; bottom: 14px; display: flex; gap: 8px; flex-wrap: wrap;
      z-index: 120; font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif;
    }
    .world-action-btn {
      padding: 9px 13px; border: 2px solid rgba(255, 255, 255, 0.35); border-radius: 12px;
      background: rgba(18, 28, 48, 0.85); color: #FFFFFF; font-size: 13px; font-weight: 700; cursor: pointer;
    }
    #player-action-toast {
      position: fixed; left: 50%; top: 22px; transform: translateX(-50%);
      background: rgba(15, 23, 42, 0.88); color: #FFFDE7; border: 2px solid #FFD54F;
      padding: 9px 18px; border-radius: 999px; font-size: 14px; font-weight: 700;
      opacity: 0; transition: opacity 0.25s ease; pointer-events: none; z-index: 200;
      font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif;
    }
  `;
  document.head.appendChild(style);

  // 轉場動畫遮罩
  const transOverlay = document.createElement('div');
  transOverlay.id = 'stage-transition-overlay';
  transOverlay.innerHTML = `
    <div class="transition-ring"></div>
    <div id="transition-stage-title"></div>
    <div id="transition-stage-subtitle"></div>
  `;
  document.body.appendChild(transOverlay);

  // 建築關卡頁面
  const stageModal = document.createElement('div');
  stageModal.id = 'building-stage-modal';
  stageModal.innerHTML = `
    <div id="stage-bg-image"></div>
    <div id="stage-card">
      <div id="stage-file-badge"></div>
      <h2 id="stage-modal-title"></h2>
      <p id="stage-modal-subtitle"></p>
      <div id="stage-task-list"></div>
      <button id="exit-stage-btn" type="button">返回福隆島嶼</button>
    </div>
  `;
  document.body.appendChild(stageModal);
  document.getElementById('exit-stage-btn').addEventListener('click', closeBuildingStageModal);

  // 左上角集章面板
  const progressPanel = document.createElement('div');
  progressPanel.id = 'stamp-progress-panel';
  progressPanel.innerHTML = `
    <div class="stamp-progress-header">
      <span>福隆知識集章進度</span>
      <span id="stamp-progress-count">0 / 5</span>
    </div>
    <div id="stamp-check-slots"></div>
    <div id="stamp-complete-banner"></div>
  `;
  document.body.appendChild(progressPanel);

  // 四選一考題視窗
  const quizModal = document.createElement('div');
  quizModal.id = 'fulong-quiz-modal';
  quizModal.innerHTML = `
    <div id="fulong-quiz-card">
      <div id="quiz-station-title"></div>
      <h3 id="quiz-question-text"></h3>
      <div id="quiz-options-box"></div>
      <div id="quiz-feedback-box" class="quiz-feedback"></div>
      <button id="close-quiz-btn" type="button">稍後再答</button>
    </div>
  `;
  document.body.appendChild(quizModal);
  document.getElementById('close-quiz-btn').addEventListener('click', closeQuizModal);

  const hudTip = document.createElement('div');
  hudTip.id = 'player-hud-tip';
  hudTip.textContent = '走進車站/海灘/隧道即進關卡｜V 跟隨視角｜E 集章題｜F 釣魚、S 衝浪、C 郵輪、N 夜店';
  document.body.appendChild(hudTip);

  const actionBar = document.createElement('div');
  actionBar.id = 'player-action-bar';
  actionBar.innerHTML = `
    <button class="world-action-btn" id="btn-follow" type="button">🎥 跟隨 (V)</button>
    <button class="world-action-btn" id="btn-quiz" type="button">❓ 集章 (E)</button>
    <button class="world-action-btn" id="btn-fish" type="button">🎣 釣魚 (F)</button>
    <button class="world-action-btn" id="btn-surf" type="button">🏄 衝浪 (S)</button>
    <button class="world-action-btn" id="btn-cruise" type="button">🚢 郵輪 (C)</button>
    <button class="world-action-btn" id="btn-club" type="button">🪩 夜店 (N)</button>
  `;
  document.body.appendChild(actionBar);

  const toast = document.createElement('div');
  toast.id = 'player-action-toast';
  document.body.appendChild(toast);

  document.getElementById('btn-follow').addEventListener('click', () => {
    followPlayer = !followPlayer;
    showActionToast(followPlayer ? '已開啟攝影機跟隨角色' : '已切換為自由俯瞰視角');
  });
  document.getElementById('btn-quiz').addEventListener('click', triggerNearbyQuiz);
  document.getElementById('btn-fish').addEventListener('click', () => gameStarted && showActionToast(togglePlayerFishing().message));
  document.getElementById('btn-surf').addEventListener('click', () => gameStarted && showActionToast(togglePlayerSurfing().message));
  document.getElementById('btn-cruise').addEventListener('click', () => gameStarted && showActionToast(togglePlayerCruise().message));
  document.getElementById('btn-club').addEventListener('click', () => gameStarted && showActionToast(togglePlayerNightclub().message));

  loadSavedStamps();
  updateStampProgressUI();
}

function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xB3E5FC);

  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 500);
  updateCameraPosition();

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);

  raycaster = new THREE.Raycaster();
  pointerNDC = new THREE.Vector2();

  const hemiLight = new THREE.HemisphereLight(0xFFFFFF, 0x81D4FA, 0.85);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xFFFDE7, 1.15);
  dirLight.position.set(22, 34, 24);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  const d = 28;
  dirLight.shadow.camera.left = -d; dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d; dirLight.shadow.camera.bottom = -d;
  scene.add(dirLight);

  if (typeof buildFulongScene === 'function') buildFulongScene(scene);

  createHudAndModals();
  setupEvents();
  animate();
}

function updateCameraPosition() {
  const clampedPitch = Math.max(0.15, Math.min(Math.PI / 2 - 0.05, pitch));
  const x = target.x + radius * Math.cos(clampedPitch) * Math.sin(yaw);
  const y = target.y + radius * Math.sin(clampedPitch);
  const z = target.z + radius * Math.cos(clampedPitch) * Math.cos(yaw);
  camera.position.set(x, y, z);
  camera.lookAt(target);
}

function handleCanvasClickMove(clientX, clientY) {
  if (!gameStarted || isTransitioning || typeof setPlayerMoveTarget !== 'function') return;

  const rect = renderer.domElement.getBoundingClientRect();
  pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);

  if (Array.isArray(stampStations) && stampStations.length > 0) {
    const hits = raycaster.intersectObjects(stampStations.map((st) => st.group), true);
    if (hits.length > 0) {
      const hitObj = hits[0].object;
      const matched = stampStations.find((st) => {
        let cur = hitObj;
        while (cur) { if (cur === st.group) return true; cur = cur.parent; }
        return false;
      });
      if (matched) { openQuizModal(matched); return; }
    }
  }

  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.06);
  const hitPoint = new THREE.Vector3();
  if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
    if (typeof isPointOnLandOrBridge === 'function' && isPointOnLandOrBridge(hitPoint.x, hitPoint.z)) {
      setPlayerMoveTarget(hitPoint.x, hitPoint.z);
      return;
    }
  }

  const waterPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.55);
  if (raycaster.ray.intersectPlane(waterPlane, hitPoint)) {
    setPlayerMoveTarget(hitPoint.x, hitPoint.z);
  }
}

function setupEvents() {
  renderer.domElement.addEventListener('mousedown', (e) => {
    if (e.button === 0) { isDragging = true; dragDistance = 0; prevMouseX = e.clientX; prevMouseY = e.clientY; }
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevMouseX;
    const dy = e.clientY - prevMouseY;
    dragDistance += Math.hypot(dx, dy);
    prevMouseX = e.clientX; prevMouseY = e.clientY;
    yaw -= dx * 0.006;
    pitch += dy * 0.006;
    updateCameraPosition();
  });

  window.addEventListener('mouseup', (e) => {
    if (!isDragging) return;
    const movedPixels = dragDistance;
    isDragging = false;
    if (e.button === 0 && movedPixels < 6) handleCanvasClickMove(e.clientX, e.clientY);
  });

  renderer.domElement.addEventListener('wheel', (e) => {
    e.preventDefault();
    radius = Math.max(8, Math.min(85, radius + e.deltaY * 0.015));
    updateCameraPosition();
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (!gameStarted) return;
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    const key = e.key.toLowerCase();

    const quizModal = document.getElementById('fulong-quiz-modal');
    if (quizModal && quizModal.style.display === 'flex' && activeQuizStation) {
      const idxMap = { a: 0, '1': 0, b: 1, '2': 1, c: 2, '3': 2, d: 3, '4': 3 };
      if (key in idxMap) {
        const btns = document.querySelectorAll('#quiz-options-box .quiz-option-btn');
        if (btns[idxMap[key]] && !btns[idxMap[key]].disabled) btns[idxMap[key]].click();
      } else if (key === 'escape') {
        closeQuizModal();
      }
      return;
    }

    if (key === 'v') {
      followPlayer = !followPlayer;
      showActionToast(followPlayer ? '已開啟攝影機跟隨角色' : '已切換為自由俯瞰視角');
    } else if (key === 'e') triggerNearbyQuiz();
    else if (key === 'f') showActionToast(togglePlayerFishing().message);
    else if (key === 's') showActionToast(togglePlayerSurfing().message);
    else if (key === 'c') showActionToast(togglePlayerCruise().message);
    else if (key === 'n') showActionToast(togglePlayerNightclub().message);
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

function animate() {
  requestAnimationFrame(animate);
  if (typeof updateTravelers === 'function') updateTravelers();

  if (followPlayer && playerState && playerState.root) {
    target.lerp(new THREE.Vector3(playerState.root.position.x, 0.8, playerState.root.position.z), 0.08);
    updateCameraPosition();
  }

  renderer.render(scene, camera);
}

init();