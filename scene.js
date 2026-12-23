// 宣告全域陣列，用來存放所有需要移動的路人與單車騎士公仔物件
let travelers = [];
// 宣告全域陣列，用來存放所有在海面上衝浪的公仔與海浪物件
let surfers = [];
// 宣告全域陣列，用來存放超級豪華郵輪與動態部件
let cruiseShips = [];
// 宣告全域陣列，用來存放釣鯊魚的公仔與海面上掙扎的鯊魚物件
let sharkFishers = [];
// 宣告全域陣列，用來存放空中盤旋的海鷗物件
let seagulls = [];
// 宣告全域陣列，用來存放海面浮球與小帆船物件
let seaProps = [];
// 宣告全域陣列，用來存放夜店場景中的動態元件（舞池燈格、迪斯可球、DJ 與跳舞公仔）
let nightclubAnimations = [];
// 宣告全域陣列，用來存放所有海洋生物（海豚、海龜、鬼蝠魟、水母、熱帶魚群）
let marineCreatures = [];
// 宣告全域陣列，用來存放可走區域（整合島嶼陸地、沙灘、步道與跨海大橋）
let walkableZones = [];
// 宣告全域陣列，用來存放不可穿越的靜態障礙物（樹、房屋、物品、地標）
let staticObstacles = [];
// 宣告全域陣列，用來存放 5 個福隆知識集章點物件
let stampStations = [];
// 宣告全域陣列，用來存放可觸碰進入關卡的建築物觸發器
let buildingPortals = [];
// 跨場景保留已答對的集章 ID
let completedStampIds = new Set();
// 宣告全域物件，用來存放玩家角色、暱稱牌、互動狀態與移動狀態
let playerState = null;

// 記錄夜店中心位置（供玩家進入夜店互動判定使用）
const NIGHTCLUB_CENTER = { x: -7.2, z: 6.2, radius: 5.2 };

// 5 個福隆知識集章點資料與四選一考題（已對齊整合後的島嶼座標）
const FULONG_QUIZ_STATIONS = [
  {
    id: 0,
    title: '福隆車站站前廣場',
    x: -7.2,
    z: -2.8,
    question: '福隆站前最受旅人歡迎、搭火車或騎單車來必吃的經典美食是什麼？',
    options: ['福隆便當', '萬巒豬腳', '池上米糕', '大溪豆干'],
    answerIndex: 0
  },
  {
    id: 1,
    title: '福隆海水浴場沙雕區',
    x: 0.6,
    z: 2.2,
    question: '福隆海水浴場每年夏季最具代表性的藝術活動是什麼？',
    options: ['國際冰雕藝術季', '福隆國際沙雕藝術季', '澎湖花火節', '宜蘭童玩節'],
    answerIndex: 1
  },
  {
    id: 2,
    title: '舊草嶺隧道口',
    x: 8.8,
    z: -3.2,
    question: '舊草嶺隧道改造後，主要是哪一種熱門的休閒騎行路線？',
    options: ['越野摩托車賽道', '自行車隧道騎乘路線', '高速鐵路專用道', '滑板極限場'],
    answerIndex: 1
  },
  {
    id: 3,
    title: '福隆海岸霓虹派對區',
    x: -6.2,
    z: 6.8,
    question: '福隆位於台灣哪一個縣市的東北角海岸線上？',
    options: ['新北市貢寮區', '宜蘭縣頭城鎮', '基隆市中正區', '花蓮縣秀林鄉'],
    answerIndex: 0
  },
  {
    id: 4,
    title: '外海礁石燈塔觀景台',
    x: 16.4,
    z: 1.4,
    question: '在東北角與福隆海域航行時，燈塔主要提供哪一項重要功能？',
    options: ['替船隻指引航向與警示礁石', '收集雨水發電', '儲存海水淡化', '測量地震深度'],
    answerIndex: 0
  }
];

// 三大建築關卡設定（指定 station.jpg、beach.jpg、tunnel.jpg）
const BUILDING_STAGE_CONFIGS = [
  {
    id: 'station',
    name: '福隆火車站關卡',
    subtitle: '鐵道便當與站前集散任務',
    bgImage: 'station.jpg',
    fallbackGradient: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 55%, #f59e0b 100%)',
    x: -8.4,
    z: -5.4,
    triggerRadius: 3.6,
    accent: '#f59e0b',
    tasks: [
      '確認站前月台時刻表與旅遊諮詢牌',
      '清點熱騰騰的福隆便當份數（控肉＋滷蛋）',
      '檢查租借單車胎壓並準備出發'
    ]
  },
  {
    id: 'beach',
    name: '福隆海灘關卡',
    subtitle: '黃金沙灘與沙雕藝術挑戰',
    bgImage: 'beach.jpg',
    fallbackGradient: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 50%, #fde047 100%)',
    x: 1.4,
    z: 3.8,
    triggerRadius: 3.5,
    accent: '#0ea5e9',
    tasks: [
      '巡視遮陽傘區與海巡救生警戒線',
      '修補主沙雕塔尖與側翼城堡細節',
      '回收沙灘排球與海面漂流垃圾'
    ]
  },
  {
    id: 'tunnel',
    name: '舊草嶺隧道關卡',
    subtitle: '百年紅磚拱門與單車光影衝刺',
    bgImage: 'tunnel.jpg',
    fallbackGradient: 'linear-gradient(135deg, #451a03 0%, #9a3412 55%, #fbbf24 100%)',
    x: 9.8,
    z: -4.8,
    triggerRadius: 3.4,
    accent: '#ea580c',
    tasks: [
      '開啟隧道內照明與丟丟銅音樂播放',
      '引導雙向自行車隊保持安全間距',
      '抵達南口觀景台拍攝龜山島合照'
    ]
  }
];

// 建立膠囊幾何體的相容輔助函式
function createCapsuleGeometry(radius, length, capSegments = 6, radialSegments = 8) {
  if (typeof THREE.CapsuleGeometry === 'function') {
    return new THREE.CapsuleGeometry(radius, length, capSegments, radialSegments);
  }
  return new THREE.CylinderGeometry(radius, radius, length, radialSegments);
}

// 建立大頭可愛公仔模型
function createCuteDollFigure(options) {
  const {
    shirtColor = 0xFF7043,
    hairColor = 0xFF4081,
    hasHat = false,
    hatColor = 0xFDD835,
    hasBackpack = false,
    backpackColor = 0x5C6BC0,
    hasFishingRod = false,
    petType = 'none',
    petColor = 0xFFCC80,
    isCyclist = false,
    isAngler = false
  } = options;

  const rootGroup = new THREE.Group();
  const dollGroup = new THREE.Group();

  const headRadius = 0.25;
  const bodyRadius = 0.14;
  const bodyCylinderLen = 0.14;
  const limbRadius = 0.055;
  const limbCylinderLen = 0.14;

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xFFE0BD, roughness: 0.55 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x37474F, roughness: 0.75 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.5, flatShading: true });

  const bodyMesh = new THREE.Mesh(createCapsuleGeometry(bodyRadius, bodyCylinderLen, 6, 10), shirtMat);
  bodyMesh.position.set(0, 0.21, 0);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  dollGroup.add(bodyMesh);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 14, 14), skinMat);
  const headY = 0.42 + headRadius * 0.85;
  headMesh.position.set(0, headY, 0);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  dollGroup.add(headMesh);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius * 1.05, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.position.set(0, headY + 0.01, -0.01);
  hairCap.rotation.x = -0.15;
  hairCap.castShadow = true;
  dollGroup.add(hairCap);

  [-1, 1].forEach((side) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), hairMat);
    puff.position.set(side * (headRadius * 0.95), headY + 0.08, -0.02);
    puff.castShadow = true;
    dollGroup.add(puff);
  });

  if (hasHat) {
    const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.6, flatShading: true });
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.14, 10), hatMat);
    hatCrown.position.set(0, headY + headRadius * 0.95, 0);
    hatCrown.castShadow = true;
    dollGroup.add(hatCrown);

    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 12), hatMat);
    hatBrim.position.set(0, headY + headRadius * 0.72, 0.03);
    hatBrim.castShadow = true;
    dollGroup.add(hatBrim);
  }

  if (hasBackpack) {
    const packMat = new THREE.MeshStandardMaterial({ color: backpackColor, roughness: 0.7 });
    const packMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.13), packMat);
    packMesh.position.set(0, 0.24, -bodyRadius - 0.05);
    packMesh.castShadow = true;
    dollGroup.add(packMesh);
  }

  let rodGroup = null;
  if (hasFishingRod) {
    rodGroup = new THREE.Group();
    const rodMat = new THREE.MeshStandardMaterial({ color: 0x37474F, roughness: 0.4, metalness: 0.3 });
    const gripMat = new THREE.MeshStandardMaterial({ color: 0xFFA726, roughness: 0.7 });

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.035, 1.05, 8), rodMat);
    pole.position.set(0, 0.52, 0);
    pole.castShadow = true;
    rodGroup.add(pole);

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 8), gripMat);
    grip.position.set(0, 0.12, 0);
    rodGroup.add(grip);

    rodGroup.position.set(bodyRadius + 0.06, 0.22, -0.06);
    rodGroup.rotation.x = -0.35;
    rodGroup.rotation.z = -0.22;
    dollGroup.add(rodGroup);
  }

  const armGeo = createCapsuleGeometry(limbRadius, limbCylinderLen, 5, 8);
  const shoulderY = 0.36;
  const shoulderX = bodyRadius + limbRadius * 0.75;

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-shoulderX, shoulderY, 0);
  const leftArmMesh = new THREE.Mesh(armGeo, skinMat);
  leftArmMesh.position.set(0, -limbCylinderLen * 0.85, 0);
  leftArmMesh.castShadow = true;
  leftArmPivot.add(leftArmMesh);
  dollGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(shoulderX, shoulderY, 0);
  const rightArmMesh = new THREE.Mesh(armGeo, skinMat);
  rightArmMesh.position.set(0, -limbCylinderLen * 0.85, 0);
  rightArmMesh.castShadow = true;
  rightArmPivot.add(rightArmMesh);
  dollGroup.add(rightArmPivot);

  const legGeo = createCapsuleGeometry(limbRadius * 1.05, limbCylinderLen, 5, 8);
  const hipY = 0.10;
  const hipX = bodyRadius * 0.55;

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-hipX, hipY, 0);
  const leftLegMesh = new THREE.Mesh(legGeo, pantsMat);
  leftLegMesh.position.set(0, -limbCylinderLen * 0.9, 0);
  leftLegMesh.castShadow = true;
  leftLegPivot.add(leftLegMesh);
  dollGroup.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(hipX, hipY, 0);
  const rightLegMesh = new THREE.Mesh(legGeo, pantsMat);
  rightLegMesh.position.set(0, -limbCylinderLen * 0.9, 0);
  rightLegMesh.castShadow = true;
  rightLegPivot.add(rightLegMesh);
  dollGroup.add(rightLegPivot);

  let leftPedal = null;
  let rightPedal = null;

  if (isCyclist) {
    const bikeGroup = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x00ACC1, roughness: 0.4 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.8 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x8D6E63, roughness: 0.7 });
    const pedalMat = new THREE.MeshStandardMaterial({ color: 0xFFB300, roughness: 0.5 });

    const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.08, 12);
    wheelGeo.rotateZ(Math.PI / 2);

    const frontWheel = new THREE.Mesh(wheelGeo, tireMat);
    frontWheel.position.set(0, 0.24, 0.44);
    frontWheel.castShadow = true;
    bikeGroup.add(frontWheel);

    const backWheel = new THREE.Mesh(wheelGeo, tireMat);
    backWheel.position.set(0, 0.24, -0.44);
    backWheel.castShadow = true;
    bikeGroup.add(backWheel);

    const mainBeam = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.82), frameMat);
    mainBeam.position.set(0, 0.36, 0);
    mainBeam.castShadow = true;
    bikeGroup.add(mainBeam);

    const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 8), frameMat);
    seatPost.position.set(0, 0.48, -0.14);
    bikeGroup.add(seatPost);

    const handlePost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.46, 8), frameMat);
    handlePost.position.set(0, 0.52, 0.32);
    bikeGroup.add(handlePost);

    const handleBar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.05), tireMat);
    handleBar.position.set(0, 0.74, 0.32);
    handleBar.castShadow = true;
    bikeGroup.add(handleBar);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.26), seatMat);
    seat.position.set(0, 0.65, -0.16);
    seat.castShadow = true;
    bikeGroup.add(seat);

    const pedalGeo = new THREE.BoxGeometry(0.11, 0.04, 0.14);
    leftPedal = new THREE.Mesh(pedalGeo, pedalMat);
    leftPedal.position.set(-0.18, 0.28, 0.05);
    bikeGroup.add(leftPedal);

    rightPedal = new THREE.Mesh(pedalGeo, pedalMat);
    rightPedal.position.set(0.18, 0.28, -0.05);
    bikeGroup.add(rightPedal);

    rootGroup.add(bikeGroup);

    dollGroup.position.set(0, 0.66, -0.14);
    leftArmPivot.rotation.x = -1.15;
    leftArmPivot.rotation.z = -0.12;
    rightArmPivot.rotation.x = -1.15;
    rightArmPivot.rotation.z = 0.12;
  } else {
    dollGroup.position.set(0, 0.24, 0);
  }

  if (isAngler) {
    dollGroup.rotation.x = -0.2;
    leftArmPivot.rotation.x = -1.25;
    rightArmPivot.rotation.x = -1.25;
  }

  rootGroup.add(dollGroup);

  let petGroup = null;
  let petLegFront = null;
  let petLegBack = null;

  if (petType !== 'none') {
    petGroup = new THREE.Group();
    const petMat = new THREE.MeshStandardMaterial({ color: petColor, roughness: 0.65, flatShading: true });
    const earMat = new THREE.MeshStandardMaterial({ color: 0x5D4037, roughness: 0.7, flatShading: true });

    const pBody = new THREE.Mesh(createCapsuleGeometry(0.09, 0.16, 5, 8), petMat);
    pBody.rotation.x = Math.PI / 2;
    pBody.position.set(0, 0.16, 0);
    pBody.castShadow = true;
    petGroup.add(pBody);

    const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), petMat);
    pHead.position.set(0, 0.26, 0.14);
    pHead.castShadow = true;
    petGroup.add(pHead);

    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(
        petType === 'cat' ? new THREE.ConeGeometry(0.05, 0.11, 4) : new THREE.BoxGeometry(0.05, 0.11, 0.06),
        earMat
      );
      ear.position.set(side * 0.08, 0.37, 0.13);
      ear.rotation.z = -side * 0.2;
      petGroup.add(ear);
    });

    const pLegGeo = createCapsuleGeometry(0.03, 0.07, 4, 6);
    petLegFront = new THREE.Mesh(pLegGeo, petMat);
    petLegFront.position.set(0, 0.07, 0.1);
    petGroup.add(petLegFront);

    petLegBack = new THREE.Mesh(pLegGeo, petMat);
    petLegBack.position.set(0, 0.07, -0.1);
    petGroup.add(petLegBack);

    petGroup.position.set(-0.55, 0, -0.35);
    rootGroup.add(petGroup);
  }

  return {
    rootGroup,
    dollGroup,
    rodGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    leftPedal,
    rightPedal,
    petGroup,
    petLegFront,
    petLegBack
  };
}

// 註冊圓形或矩形靜態障礙物
function registerStaticObstacle(x, z, radius, shape = 'circle', width = 0, depth = 0, angle = 0) {
  staticObstacles.push({ x, z, radius, shape, width, depth, angle });
}

// 判斷某個 (x, z) 點是否落在整合後的福隆島嶼／跨海大橋上
function isPointOnLandOrBridge(x, z) {
  for (let i = 0; i < walkableZones.length; i++) {
    const zone = walkableZones[i];
    if (zone.kind === 'rect') {
      if (Math.abs(x - zone.x) <= zone.width / 2 && Math.abs(z - zone.z) <= zone.depth / 2) {
        return true;
      }
    } else if (zone.kind === 'circle') {
      if (Math.hypot(x - zone.x, z - zone.z) <= zone.radius) {
        return true;
      }
    } else if (zone.kind === 'capsule') {
      const dx = x - zone.cx;
      const dz = z - zone.cz;
      const cosA = Math.cos(-zone.angle);
      const sinA = Math.sin(-zone.angle);
      const localX = dx * cosA - dz * sinA;
      const localZ = dx * sinA + dz * cosA;
      if (Math.abs(localX) <= zone.width / 2 + 0.25 && Math.abs(localZ) <= zone.length / 2 + 0.25) {
        return true;
      }
    }
  }
  return false;
}

// 檢查某個 (x, z) 位置是否與靜態障礙物或動態路人／騎士碰撞
function checkObstacleCollision(x, z, agentRadius = 0.45) {
  for (let i = 0; i < staticObstacles.length; i++) {
    const obs = staticObstacles[i];
    if (obs.shape === 'circle') {
      const dist = Math.hypot(x - obs.x, z - obs.z);
      if (dist < obs.radius + agentRadius) {
        return { collided: true, ox: obs.x, oz: obs.z, minDist: obs.radius + agentRadius };
      }
    } else if (obs.shape === 'box') {
      const dx = x - obs.x;
      const dz = z - obs.z;
      const cosA = Math.cos(-obs.angle);
      const sinA = Math.sin(-obs.angle);
      const localX = dx * cosA - dz * sinA;
      const localZ = dx * sinA + dz * cosA;
      const halfW = obs.width / 2 + agentRadius;
      const halfD = obs.depth / 2 + agentRadius;
      if (Math.abs(localX) < halfW && Math.abs(localZ) < halfD) {
        const clampedX = Math.max(-obs.width / 2, Math.min(obs.width / 2, localX));
        const clampedZ = Math.max(-obs.depth / 2, Math.min(obs.depth / 2, localZ));
        const worldClampX = obs.x + clampedX * Math.cos(obs.angle) - clampedZ * Math.sin(obs.angle);
        const worldClampZ = obs.z + clampedX * Math.sin(obs.angle) + clampedZ * Math.cos(obs.angle);
        return { collided: true, ox: worldClampX, oz: worldClampZ, minDist: agentRadius };
      }
    }
  }

  for (let i = 0; i < travelers.length; i++) {
    const person = travelers[i];
    const px = person.rootGroup.position.x;
    const pz = person.rootGroup.position.z;
    const pRadius = person.isCyclist ? 0.72 : 0.48;
    const dist = Math.hypot(x - px, z - pz);
    if (dist < pRadius + agentRadius) {
      return { collided: true, ox: px, oz: pz, minDist: pRadius + agentRadius };
    }
  }

  return { collided: false };
}

// 尋找靠近目標點的合法無碰撞位置
function resolveSafeTargetPosition(targetX, targetZ, agentRadius = 0.45) {
  let tx = Math.max(-85, Math.min(85, targetX));
  let tz = Math.max(-85, Math.min(85, targetZ));

  for (let iter = 0; iter < 6; iter++) {
    const hit = checkObstacleCollision(tx, tz, agentRadius);
    if (!hit.collided) break;
    let dx = tx - hit.ox;
    let dz = tz - hit.oz;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;
    tx = hit.ox + dx * (hit.minDist + 0.12);
    tz = hit.oz + dz * (hit.minDist + 0.12);
  }

  return { x: tx, z: tz };
}

// 建立整合後的單一福隆島嶼地形（主島＋沙灘＋夜店區＋隧道山丘＋燈塔礁石島）
function createFulongIslandTerrain(scene) {
  const islandGroup = new THREE.Group();

  // 島嶼底座岩層（深海砂岩裙邊）
  const baseRockMat = new THREE.MeshStandardMaterial({
    color: 0x5D6D7E,
    roughness: 0.92,
    flatShading: true
  });

  const lobes = [
    { x: -7.5, z: -3.2, r: 8.6, color: 0xE8EEF2, y: 0.04 },   // 火車站廣場
    { x: 0.8, z: 2.2, r: 9.8, color: 0xFFE082, y: 0.05 },     // 黃金沙灘與沙雕區
    { x: 9.2, z: -3.2, r: 8.4, color: 0xA5D6A7, y: 0.06 },     // 舊草嶺隧道綠地
    { x: -7.2, z: 6.2, r: 7.4, color: 0x261C4C, y: 0.05 },     // 霓虹夜店區
    { x: 16.4, z: 1.4, r: 6.3, color: 0xCFD8DC, y: 0.05 },     // 外海燈塔礁石島
    { x: -1.5, z: -2.2, r: 7.5, color: 0xF3E5AB, y: 0.03 },    // 中央連接步道
    { x: 5.5, z: -1.2, r: 7.0, color: 0xC8E6C9, y: 0.03 }      // 東側連接步道
  ];

  lobes.forEach((lobe) => {
    const skirt = new THREE.Mesh(
      new THREE.CylinderGeometry(lobe.r * 1.03, lobe.r * 1.18, 1.55, 24),
      baseRockMat
    );
    skirt.position.set(lobe.x, -0.78, lobe.z);
    skirt.receiveShadow = true;
    skirt.castShadow = true;
    islandGroup.add(skirt);

    const topDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(lobe.r, lobe.r * 1.02, 0.24, 24),
      new THREE.MeshStandardMaterial({
        color: lobe.color,
        roughness: lobe.color === 0x261C4C ? 0.5 : 0.85,
        flatShading: true
      })
    );
    topDisc.position.set(lobe.x, lobe.y - 0.1, lobe.z);
    topDisc.receiveShadow = true;
    islandGroup.add(topDisc);

    walkableZones.push({ kind: 'circle', x: lobe.x, z: lobe.z, radius: lobe.r * 0.96 });
  });

  // 島嶼邊緣自然礁石圈（增加微縮島嶼層次）
  const rimRocks = [
    { x: -15.6, z: -4.2, s: 1.4 },
    { x: -14.2, z: 9.8, s: 1.2 },
    { x: -1.5, z: 12.2, s: 1.35 },
    { x: 10.6, z: 8.8, s: 1.5 },
    { x: 17.5, z: -6.8, s: 1.25 },
    { x: 22.8, z: 3.6, s: 1.45 }
  ];
  rimRocks.forEach((rk) => {
    const mesh = new THREE.Mesh(
      new THREE.DodecahedronGeometry(rk.s, 0),
      baseRockMat
    );
    mesh.scale.set(1.3, 0.55, 1.1);
    mesh.position.set(rk.x, -0.25, rk.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    islandGroup.add(mesh);
    registerStaticObstacle(rk.x, rk.z, rk.s * 0.85, 'circle');
  });

  scene.add(islandGroup);
}

// 建立 5 個福隆知識集章點（預設為空心橘色圓圈，答對後轉為實心橘色圓圈）
function createStampStations(scene) {
  stampStations = [];
  const orangeHex = 0xFF6D00;

  FULONG_QUIZ_STATIONS.forEach((stationData) => {
    const group = new THREE.Group();
    group.position.set(stationData.x, 0.06, stationData.z);

    const hollowOuter = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.92, 32),
      new THREE.MeshBasicMaterial({
        color: orangeHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95
      })
    );
    hollowOuter.rotation.x = -Math.PI / 2;
    hollowOuter.position.y = 0.02;
    group.add(hollowOuter);

    const solidCircle = new THREE.Mesh(
      new THREE.CircleGeometry(0.92, 32),
      new THREE.MeshStandardMaterial({
        color: orangeHex,
        emissive: 0xFF3D00,
        emissiveIntensity: 0.45,
        roughness: 0.35,
        side: THREE.DoubleSide
      })
    );
    solidCircle.rotation.x = -Math.PI / 2;
    solidCircle.position.y = 0.03;
    solidCircle.visible = false;
    group.add(solidCircle);

    const floatingHollowRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.065, 12, 28),
      new THREE.MeshStandardMaterial({
        color: orangeHex,
        emissive: 0xFF6D00,
        emissiveIntensity: 0.45,
        roughness: 0.3
      })
    );
    floatingHollowRing.position.y = 1.65;
    group.add(floatingHollowRing);

    const floatingSolidSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 18, 18),
      new THREE.MeshStandardMaterial({
        color: orangeHex,
        emissive: 0xFF3D00,
        emissiveIntensity: 0.55,
        roughness: 0.25
      })
    );
    floatingSolidSphere.position.y = 1.65;
    floatingSolidSphere.visible = false;
    group.add(floatingSolidSphere);

    scene.add(group);

    const isDone = completedStampIds.has(stationData.id);
    if (isDone) {
      hollowOuter.visible = false;
      solidCircle.visible = true;
      floatingHollowRing.visible = false;
      floatingSolidSphere.visible = true;
    }

    stampStations.push({
      ...stationData,
      group,
      hollowOuter,
      solidCircle,
      floatingHollowRing,
      floatingSolidSphere,
      completed: isDone,
      phase: stationData.id * 1.1
    });
  });
}

function markStampStationCompleted(stationId) {
  completedStampIds.add(stationId);
  const station = stampStations.find((s) => s.id === stationId);
  if (!station) return;
  station.completed = true;
  station.hollowOuter.visible = false;
  station.solidCircle.visible = true;
  station.floatingHollowRing.visible = false;
  station.floatingSolidSphere.visible = true;
}

function resetAllStampStations() {
  completedStampIds.clear();
  stampStations.forEach((station) => {
    station.completed = false;
    station.hollowOuter.visible = true;
    station.solidCircle.visible = false;
    station.floatingHollowRing.visible = true;
    station.floatingSolidSphere.visible = false;
  });
}

function findNearbyStampStation(maxDist = 3.8) {
  if (!playerState || !playerState.root || stampStations.length === 0) return null;
  const px = playerState.root.position.x;
  const pz = playerState.root.position.z;

  let best = null;
  let bestDist = Infinity;

  stampStations.forEach((st) => {
    const d = Math.hypot(px - st.x, pz - st.z);
    if (d <= maxDist && d < bestDist) {
      best = st;
      bestDist = d;
    }
  });

  return best;
}

function findNearbyBuildingStage() {
  if (!playerState || !playerState.root || buildingPortals.length === 0) return null;
  const px = playerState.root.position.x;
  const pz = playerState.root.position.z;

  for (let i = 0; i < buildingPortals.length; i++) {
    const portal = buildingPortals[i];
    const dist = Math.hypot(px - portal.x, pz - portal.z);
    if (dist <= portal.triggerRadius) {
      return portal;
    }
  }
  return null;
}

// 建立玩家暱稱飄浮 Sprite 標籤
function createNicknameSprite(nickname) {
  const safeName = (nickname && nickname.trim()) ? nickname.trim() : '旅人';
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(20, 28, 45, 0.78)';
  ctx.beginPath();
  ctx.roundRect(18, 10, 220, 44, 22);
  ctx.fill();

  ctx.strokeStyle = '#FFD54F';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 26px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(safeName, 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.7, 0.42, 1);
  return sprite;
}

// 建立玩家專屬衝浪板與魚線浮標組件
function createPlayerActivityProps(scene) {
  const boardGroup = new THREE.Group();
  const boardGeo = new THREE.IcosahedronGeometry(0.68, 1);
  boardGeo.scale(0.58, 0.1, 1.9);
  const boardMat = new THREE.MeshStandardMaterial({
    color: 0x00E5FF,
    roughness: 0.35,
    flatShading: true
  });
  const boardMesh = new THREE.Mesh(boardGeo, boardMat);
  boardMesh.castShadow = true;
  boardGroup.add(boardMesh);

  const surfFoam = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.85, 20),
    new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75
    })
  );
  surfFoam.rotation.x = -Math.PI / 2;
  surfFoam.position.y = -0.04;
  boardGroup.add(surfFoam);
  boardGroup.visible = false;

  const bobber = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0xFF5252,
      emissive: 0xFF1744,
      emissiveIntensity: 0.4
    })
  );
  bobber.visible = false;
  scene.add(bobber);

  const lineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(),
    new THREE.Vector3()
  ]);
  const lineMat = new THREE.LineBasicMaterial({ color: 0xFFFFFF });
  const fishingLine = new THREE.Line(lineGeo, lineMat);
  fishingLine.visible = false;
  scene.add(fishingLine);

  return { boardGroup, surfFoam, bobber, fishingLine };
}

// 依玩家自訂設定建立或更新玩家角色
function spawnOrUpdatePlayer(scene, config) {
  if (playerState && playerState.root) {
    scene.remove(playerState.root);
  }
  if (playerState && playerState.targetMarker) {
    scene.remove(playerState.targetMarker);
  }
  if (playerState && playerState.props) {
    scene.remove(playerState.props.bobber);
    scene.remove(playerState.props.fishingLine);
    playerState.props = null;
  }

  const doll = createCuteDollFigure({
    shirtColor: config.shirtColor,
    hairColor: config.hairColor,
    hasHat: config.hasHat,
    hatColor: config.hatColor,
    hasBackpack: config.hasBackpack,
    backpackColor: 0x3949AB,
    hasFishingRod: config.hasFishingRod,
    petType: config.hasPet ? 'dog' : 'none',
    petColor: 0xFFB74D
  });

  const startX = -4.6;
  const startZ = -1.6;
  doll.rootGroup.position.set(startX, 0.06, startZ);

  const nameSprite = createNicknameSprite(config.nickname);
  nameSprite.position.set(0, 1.32, 0);
  doll.dollGroup.add(nameSprite);

  const swimRing = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.52, 20),
    new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75
    })
  );
  swimRing.rotation.x = -Math.PI / 2;
  swimRing.position.set(0, -0.46, 0);
  swimRing.visible = false;
  doll.rootGroup.add(swimRing);

  const props = createPlayerActivityProps(scene);
  props.boardGroup.position.set(0, -0.02, 0);
  doll.rootGroup.add(props.boardGroup);

  scene.add(doll.rootGroup);

  const markerGroup = new THREE.Group();
  const outerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.44, 24),
    new THREE.MeshBasicMaterial({
      color: 0xFFD54F,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
    })
  );
  outerRing.rotation.x = -Math.PI / 2;
  markerGroup.add(outerRing);
  markerGroup.position.set(startX, 0.08, startZ);
  markerGroup.visible = false;
  scene.add(markerGroup);

  playerState = {
    config,
    doll,
    root: doll.rootGroup,
    nameSprite,
    swimRing,
    targetMarker: markerGroup,
    props,
    hasTarget: false,
    targetX: startX,
    targetZ: startZ,
    isSwimming: false,
    isSurfing: false,
    isFishing: false,
    isOnCruise: false,
    isDancingClub: false,
    fishBiteReady: false,
    fishTimer: 0,
    catchCount: 0,
    animPhase: 0,
    walkSpeed: 0.05,
    swimSpeed: 0.036,
    surfSpeed: 0.072,
    stageCooldownId: null,
    stageCooldownTimer: 0
  };
}

// 設定玩家新的滑鼠點擊移動目標
function setPlayerMoveTarget(x, z) {
  if (!playerState || !playerState.root) return;

  if (playerState.isOnCruise) {
    playerState.isOnCruise = false;
  }
  if (playerState.isFishing) {
    stopFishing();
  }

  const safe = resolveSafeTargetPosition(x, z, 0.45);
  playerState.targetX = safe.x;
  playerState.targetZ = safe.z;
  playerState.hasTarget = true;

  const onLand = isPointOnLandOrBridge(safe.x, safe.z);
  playerState.targetMarker.position.set(safe.x, onLand ? 0.08 : -0.48, safe.z);
  playerState.targetMarker.visible = true;
}

function stopFishing() {
  if (!playerState) return;
  playerState.isFishing = false;
  playerState.fishBiteReady = false;
  playerState.fishTimer = 0;
  if (playerState.props) {
    playerState.props.bobber.visible = false;
    playerState.props.fishingLine.visible = false;
  }
}

function togglePlayerFishing() {
  if (!playerState || !playerState.root) return { ok: false, message: '角色尚未準備好' };

  if (playerState.isFishing) {
    const caughtGoodie = playerState.fishBiteReady || Math.random() < 0.65;
    stopFishing();
    if (caughtGoodie) {
      playerState.catchCount += 1;
      const prizes = ['福隆黃金鯛', '霓虹小水母', '海灘寶箱', '大隻鬼頭刀', '閃亮海星'];
      const item = prizes[playerState.catchCount % prizes.length];
      return { ok: true, message: `收竿成功！釣到了「${item}」（累計 ${playerState.catchCount} 尾）` };
    }
    return { ok: true, message: '收竿了！再等魚兒上鉤一次吧～' };
  }

  const pos = playerState.root.position;
  const yaw = playerState.root.rotation.y;
  const bobX = pos.x + Math.sin(yaw) * 2.1;
  const bobZ = pos.z + Math.cos(yaw) * 2.1;

  const targetOnWater = !isPointOnLandOrBridge(bobX, bobZ);
  if (!targetOnWater && !playerState.isSwimming && !playerState.isOnCruise) {
    return { ok: false, message: '請面向水面或走到海邊、船邊再拋竿釣魚！' };
  }

  playerState.isFishing = true;
  playerState.isSurfing = false;
  playerState.isDancingClub = false;
  playerState.hasTarget = false;
  playerState.targetMarker.visible = false;
  playerState.fishBiteReady = false;
  playerState.fishTimer = 0;

  playerState.props.bobber.position.set(bobX, -0.45, bobZ);
  playerState.props.bobber.visible = true;
  playerState.props.fishingLine.visible = true;

  return { ok: true, message: '已拋出釣竿！等浮標跳動時再按一次 F 收竿～' };
}

function togglePlayerSurfing() {
  if (!playerState || !playerState.root) return { ok: false, message: '角色尚未準備好' };

  if (playerState.isSurfing) {
    playerState.isSurfing = false;
    playerState.props.boardGroup.visible = false;
    return { ok: true, message: '結束衝浪，回到一般游泳狀態。' };
  }

  const pos = playerState.root.position;
  if (isPointOnLandOrBridge(pos.x, pos.z) && !playerState.isOnCruise) {
    return { ok: false, message: '先走到海面上才能踩衝浪板喔！' };
  }

  stopFishing();
  playerState.isOnCruise = false;
  playerState.isDancingClub = false;
  playerState.isSurfing = true;
  playerState.props.boardGroup.visible = true;

  if (!playerState.hasTarget) {
    const yaw = playerState.root.rotation.y;
    setPlayerMoveTarget(pos.x + Math.sin(yaw) * 6.5, pos.z + Math.cos(yaw) * 6.5);
  }

  return { ok: true, message: '衝浪模式啟動！點擊海面即可乘風破浪～' };
}

function togglePlayerCruise() {
  if (!playerState || !playerState.root) return { ok: false, message: '角色尚未準備好' };

  if (playerState.isOnCruise) {
    playerState.isOnCruise = false;
    return { ok: true, message: '已離開郵輪，回到海面自由活動！' };
  }

  if (cruiseShips.length === 0) {
    return { ok: false, message: '目前附近沒有郵輪。' };
  }

  const pos = playerState.root.position;
  const ship = cruiseShips[0];
  const shipPos = ship.mesh.position;
  const dist = Math.hypot(pos.x - shipPos.x, pos.z - shipPos.z);

  if (dist > 14.5) {
    return { ok: false, message: `距離豪華郵輪還有 ${Math.round(dist - 10)} 單位，靠近郵輪再按 C 登船！` };
  }

  stopFishing();
  playerState.isSurfing = false;
  playerState.isDancingClub = false;
  playerState.hasTarget = false;
  playerState.targetMarker.visible = false;
  playerState.props.boardGroup.visible = false;
  playerState.isOnCruise = true;

  return { ok: true, message: '成功登上超級豪華郵輪！正在海上巡航中（按 C 可隨時下船）' };
}

function togglePlayerNightclub() {
  if (!playerState || !playerState.root) return { ok: false, message: '角色尚未準備好' };

  if (playerState.isDancingClub) {
    playerState.isDancingClub = false;
    return { ok: true, message: '離開舞池，恢復正常散步。' };
  }

  const pos = playerState.root.position;
  const dist = Math.hypot(pos.x - NIGHTCLUB_CENTER.x, pos.z - NIGHTCLUB_CENTER.z);

  if (dist > NIGHTCLUB_CENTER.radius + 2.5) {
    return { ok: false, message: '走到島嶼南側「霓虹電音夜店」附近再按 N 加入舞池狂歡！' };
  }

  stopFishing();
  playerState.isSurfing = false;
  playerState.isOnCruise = false;
  playerState.hasTarget = false;
  playerState.targetMarker.visible = false;
  playerState.props.boardGroup.visible = false;
  playerState.isDancingClub = true;

  return { ok: true, message: '進入霓虹電音派對！跟著節奏一起跳起來～' };
}

// 建立高級斜張跨海大橋（串聯主島與燈塔礁石島）
function createYellowBridge(scene, startX, startZ, endX, endZ) {
  const bridgeGroup = new THREE.Group();
  const dx = endX - startX;
  const dz = endZ - startZ;
  const length = Math.hypot(dx, dz);
  const width = 2.8;

  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.28, length),
    new THREE.MeshStandardMaterial({ color: 0xECEFF1, roughness: 0.65 })
  );
  deck.position.y = 0.08;
  deck.receiveShadow = true;
  deck.castShadow = true;
  bridgeGroup.add(deck);

  const centerLine = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.03, length * 0.92),
    new THREE.MeshStandardMaterial({ color: 0xFFD54F, roughness: 0.4 })
  );
  centerLine.position.set(0, 0.23, 0);
  bridgeGroup.add(centerLine);

  const goldRailMat = new THREE.MeshStandardMaterial({ color: 0xFFCA28, roughness: 0.35, metalness: 0.35 });
  const silverRailMat = new THREE.MeshStandardMaterial({ color: 0xB0BEC5, roughness: 0.4, metalness: 0.5 });

  [-1, 1].forEach((side) => {
    const offsetX = side * (width / 2 - 0.16);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, length), goldRailMat);
    topRail.position.set(offsetX, 0.86, 0.04);
    bridgeGroup.add(topRail);

    const postCount = Math.max(3, Math.floor(length / 1.1));
    for (let i = 0; i <= postCount; i++) {
      const pz = -length / 2 + (i / postCount) * length;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.85, 8), goldRailMat);
      post.position.set(offsetX, 0.48, pz);
      bridgeGroup.add(post);
    }
  });

  const cx = (startX + endX) / 2;
  const cz = (startZ + endZ) / 2;
  const angle = Math.atan2(dx, dz);

  bridgeGroup.position.set(cx, 0.05, cz);
  bridgeGroup.rotation.y = angle;
  scene.add(bridgeGroup);

  walkableZones.push({ kind: 'capsule', cx, cz, width: width - 0.4, length, angle });
}

// 建立低多邊形樹
function createPolyTree(scene, x, z, isPurple = false) {
  const treeGroup = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 1.8, 8),
    new THREE.MeshStandardMaterial({ color: 0x6D4C41, roughness: 0.9 })
  );
  trunk.position.y = 0.9;
  trunk.castShadow = true;
  treeGroup.add(trunk);

  const colors = isPurple ? [0x9C27B0, 0xAB47BC, 0xCE93D8] : [0x2E7D32, 0x43A047, 0x66BB6A];
  [
    { radius: 1.05, pos: [0, 2.2, 0], color: colors[0] },
    { radius: 0.8, pos: [0.55, 1.85, 0.35], color: colors[1] },
    { radius: 0.65, pos: [-0.5, 2.0, -0.3], color: colors[2] }
  ].forEach((spec) => {
    const leafMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(spec.radius, 0),
      new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.7, flatShading: true })
    );
    leafMesh.position.set(...spec.pos);
    leafMesh.castShadow = true;
    treeGroup.add(leafMesh);
  });

  treeGroup.position.set(x, 0.04, z);
  scene.add(treeGroup);
  registerStaticObstacle(x, z, 0.55, 'circle');
}

// 建立多面體椰子樹
function createPalmTree(scene, x, z) {
  const palmGroup = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8D6E63, roughness: 0.9 });

  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 - i * 0.015, 0.18 - i * 0.015, 0.75, 7),
      trunkMat
    );
    seg.position.set(i * 0.12, 0.35 + i * 0.68, 0);
    seg.rotation.z = -0.15;
    seg.castShadow = true;
    palmGroup.add(seg);
  }

  const frondMat = new THREE.MeshStandardMaterial({ color: 0x558B2F, roughness: 0.6, flatShading: true });
  for (let i = 0; i < 6; i++) {
    const frondGeo = new THREE.IcosahedronGeometry(0.55, 0);
    frondGeo.scale(1.8, 0.25, 0.65);
    const frond = new THREE.Mesh(frondGeo, frondMat);
    const angle = (i / 6) * Math.PI * 2;
    frond.position.set(0.45 + Math.cos(angle) * 0.55, 2.85, Math.sin(angle) * 0.55);
    frond.rotation.y = -angle;
    frond.rotation.z = -0.35;
    frond.castShadow = true;
    palmGroup.add(frond);
  }

  palmGroup.position.set(x, 0.04, z);
  scene.add(palmGroup);
  registerStaticObstacle(x + 0.2, z, 0.45, 'circle');
}

// 建立福隆站前廣場建築（可觸碰進入火車站關卡）
function createFulongStation(scene, x, z) {
  const stationGroup = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 2.5, 3.0),
    new THREE.MeshStandardMaterial({ color: 0xFFF8E1, roughness: 0.8 })
  );
  body.position.set(0, 1.25, -0.8);
  body.castShadow = true;
  body.receiveShadow = true;
  stationGroup.add(body);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(5.7, 0.4, 3.5),
    new THREE.MeshStandardMaterial({ color: 0x37474F, roughness: 0.7 })
  );
  roof.position.set(0, 2.65, -0.8);
  roof.castShadow = true;
  stationGroup.add(roof);

  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(4.5, 0.18, 1.9),
    new THREE.MeshStandardMaterial({ color: 0xFF7043, roughness: 0.6 })
  );
  canopy.position.set(0, 1.85, 1.3);
  canopy.rotation.x = 0.12;
  stationGroup.add(canopy);

  stationGroup.position.set(x, 0.04, z);
  scene.add(stationGroup);
  registerStaticObstacle(x, z - 0.6, 0, 'box', 5.2, 3.1, 0);

  const cfg = BUILDING_STAGE_CONFIGS.find((c) => c.id === 'station');
  buildingPortals.push({ ...cfg, group: stationGroup, x, z: z + 1.4 });
}

// 建立沙灘設施（可觸碰進入海灘關卡）
function createBeachFeatures(scene, x, z) {
  const beachGroup = new THREE.Group();

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 2.3, 8),
    new THREE.MeshStandardMaterial({ color: 0xFFFFFF })
  );
  pole.position.set(-1.8, 1.15, -1.0);
  beachGroup.add(pole);

  const umbrella = new THREE.Mesh(
    new THREE.ConeGeometry(1.45, 0.65, 8),
    new THREE.MeshStandardMaterial({ color: 0xFF5252, roughness: 0.6, flatShading: true })
  );
  umbrella.position.set(-1.8, 2.25, -1.0);
  umbrella.castShadow = true;
  beachGroup.add(umbrella);

  const sandMat = new THREE.MeshStandardMaterial({ color: 0xFBC02D, roughness: 0.95, flatShading: true });
  const baseSand = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.6, 2.1), sandMat);
  baseSand.position.set(1.5, 0.3, -0.8);
  baseSand.castShadow = true;
  beachGroup.add(baseSand);

  const spireSand = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.15, 4), sandMat);
  spireSand.position.set(1.5, 1.15, -0.8);
  spireSand.rotation.y = Math.PI / 4;
  beachGroup.add(spireSand);

  beachGroup.position.set(x, 0.04, z);
  scene.add(beachGroup);
  registerStaticObstacle(x + 1.5, z - 0.8, 0, 'box', 2.2, 2.2, 0);

  const cfg = BUILDING_STAGE_CONFIGS.find((c) => c.id === 'beach');
  buildingPortals.push({ ...cfg, group: beachGroup, x, z: z + 0.5 });
}

// 建立舊草嶺隧道拱門（可觸碰進入隧道關卡）
function createCaolingTunnel(scene, x, z) {
  const tunnelGroup = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x8D493A, roughness: 0.85 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1C1C1C, roughness: 1.0 });

  const leftPier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, 2.6), brickMat);
  leftPier.position.set(-1.5, 1.2, 0);
  leftPier.castShadow = true;
  tunnelGroup.add(leftPier);

  const rightPier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, 2.6), brickMat);
  rightPier.position.set(1.5, 1.2, 0);
  rightPier.castShadow = true;
  tunnelGroup.add(rightPier);

  const topArch = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.9, 2.6), brickMat);
  topArch.position.set(0, 2.75, 0);
  topArch.castShadow = true;
  tunnelGroup.add(topArch);

  const innerVoid = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.3, 2.4), darkMat);
  innerVoid.position.set(0, 1.15, 0);
  tunnelGroup.add(innerVoid);

  const rotY = -Math.PI / 5;
  tunnelGroup.position.set(x, 0.04, z);
  tunnelGroup.rotation.y = rotY;
  scene.add(tunnelGroup);

  [-1.5, 1.5].forEach((pierX) => {
    const wx = x + pierX * Math.cos(rotY);
    const wz = z - pierX * Math.sin(rotY);
    registerStaticObstacle(wx, wz, 0, 'box', 1.2, 2.6, rotY);
  });

  const cfg = BUILDING_STAGE_CONFIGS.find((c) => c.id === 'tunnel');
  buildingPortals.push({ ...cfg, group: tunnelGroup, x, z: z + 1.2 });
}

// 建立霓虹電音夜店場景
function createNightclubScene(scene, x, z) {
  const clubGroup = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1A103C, roughness: 0.4, metalness: 0.5 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.1, 0.45), wallMat);
  backWall.position.set(0, 1.55, -3.1);
  backWall.castShadow = true;
  clubGroup.add(backWall);

  const neonPinkMat = new THREE.MeshStandardMaterial({ color: 0xFF007F, emissive: 0xFF007F, emissiveIntensity: 1.4 });
  const neonCyanMat = new THREE.MeshStandardMaterial({ color: 0x00E5FF, emissive: 0x00E5FF, emissiveIntensity: 1.4 });

  const topNeon = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.2, 0.55), neonPinkMat);
  topNeon.position.set(0, 3.15, -3.1);
  clubGroup.add(topNeon);

  const clubLogo = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), neonPinkMat);
  clubLogo.position.set(0, 2.45, -2.75);
  clubGroup.add(clubLogo);

  const djBooth = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 1.0, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x283593, roughness: 0.3, metalness: 0.6 })
  );
  djBooth.position.set(0, 0.5, -2.2);
  clubGroup.add(djBooth);

  const djDoll = createCuteDollFigure({ shirtColor: 0xFF007F, hairColor: 0x00E5FF, hasHat: true, hatColor: 0xFFD54F });
  djDoll.rootGroup.position.set(0, 0, -2.75);
  clubGroup.add(djDoll.rootGroup);

  const danceTiles = [];
  const tilePalette = [0xFF007F, 0x00E5FF, 0x76FF03, 0xFFEA00, 0xD500F9];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const initColor = tilePalette[(row + col) % tilePalette.length];
      const tileMat = new THREE.MeshStandardMaterial({ color: initColor, emissive: initColor, emissiveIntensity: 0.75 });
      const tile = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.12, 1.02), tileMat);
      tile.position.set(-1.55 + col * 1.04, 0.06, -0.9 + row * 1.04);
      clubGroup.add(tile);
      danceTiles.push({ mesh: tile, index: row * 4 + col });
    }
  }

  const discoBall = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.48, 1),
    new THREE.MeshStandardMaterial({ color: 0xFFFFFF, emissive: 0xB388FF, emissiveIntensity: 0.45, metalness: 0.9, flatShading: true })
  );
  discoBall.position.set(0, 2.9, 0.5);
  clubGroup.add(discoBall);

  const clubLight = new THREE.PointLight(0xFF007F, 1.5, 13);
  clubLight.position.set(0, 2.6, 0.5);
  clubGroup.add(clubLight);

  const dancerConfigs = [
    { x: -1.0, z: -0.2, shirt: 0xFF4081, hair: 0xFFEA00, hat: true, hatCol: 0x00E5FF, phase: 0 },
    { x: 1.0, z: -0.1, shirt: 0x00E676, hair: 0xD500F9, hat: false, hatCol: 0xFFFFFF, phase: 1.5 },
    { x: 0.0, z: 1.3, shirt: 0x00E5FF, hair: 0xFF9100, hat: true, hatCol: 0xFF4081, phase: 3.1 }
  ];

  const dancers = dancerConfigs.map((cfg) => {
    const dancer = createCuteDollFigure({ shirtColor: cfg.shirt, hairColor: cfg.hair, hasHat: cfg.hat, hatColor: cfg.hatCol });
    dancer.rootGroup.position.set(cfg.x, 0.12, cfg.z);
    dancer.rootGroup.rotation.y = Math.PI;
    clubGroup.add(dancer.rootGroup);
    return { doll: dancer, phase: cfg.phase };
  });

  clubGroup.position.set(x, 0.04, z);
  scene.add(clubGroup);

  nightclubAnimations.push({ discoBall, clubLogo, clubLight, danceTiles, djDoll, dancers, palette: tilePalette, beatPhase: 0 });
  registerStaticObstacle(x, z - 3.1, 0, 'box', 6.8, 0.7, 0);
}

// 建立外海礁石燈塔
function createLighthouseOutpost(scene, x, z) {
  const outpostGroup = new THREE.Group();

  const baseTower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.2, 2.2, 10),
    new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.5 })
  );
  baseTower.position.set(0, 1.1, 0);
  baseTower.castShadow = true;
  outpostGroup.add(baseTower);

  const midTower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.95, 2.0, 10),
    new THREE.MeshStandardMaterial({ color: 0xE53935, roughness: 0.5 })
  );
  midTower.position.set(0, 3.2, 0);
  midTower.castShadow = true;
  outpostGroup.add(midTower);

  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 0.85, 10),
    new THREE.MeshStandardMaterial({ color: 0xFFF59D, emissive: 0xFFD54F, emissiveIntensity: 1.2 })
  );
  lantern.position.set(0, 4.6, 0);
  outpostGroup.add(lantern);

  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 0.8, 10),
    new THREE.MeshStandardMaterial({ color: 0x263238, flatShading: true })
  );
  cap.position.set(0, 5.4, 0);
  outpostGroup.add(cap);

  outpostGroup.position.set(x, 0.04, z);
  scene.add(outpostGroup);
  registerStaticObstacle(x, z, 1.25, 'circle');
}

// 建立便當攤車
function createBentoStall(scene, x, z, rotationY = 0) {
  const stallGroup = new THREE.Group();
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.95, 1.1),
    new THREE.MeshStandardMaterial({ color: 0xA1887F, roughness: 0.75 })
  );
  counter.position.y = 0.475;
  counter.castShadow = true;
  stallGroup.add(counter);

  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.35, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xFFD54F, emissive: 0xFFB300, emissiveIntensity: 0.25 })
  );
  signBoard.position.set(0, 1.32, 0.45);
  stallGroup.add(signBoard);

  stallGroup.position.set(x, 0.04, z);
  stallGroup.rotation.y = rotationY;
  scene.add(stallGroup);
  registerStaticObstacle(x, z, 0, 'box', 2.1, 1.2, rotationY);
}

// 建立空中盤旋的海鷗
function createSeagull(scene, centerX, centerY, centerZ, radiusX, radiusZ, speed, phase) {
  const gullGroup = new THREE.Group();
  const wingMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.5, flatShading: true });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), wingMat);
  body.scale.set(0.8, 0.8, 1.5);
  gullGroup.add(body);

  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.18), wingMat);
  leftWing.position.set(-0.24, 0.03, 0);
  gullGroup.add(leftWing);

  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.18), wingMat);
  rightWing.position.set(0.24, 0.03, 0);
  gullGroup.add(rightWing);

  scene.add(gullGroup);
  seagulls.push({ mesh: gullGroup, leftWing, rightWing, centerX, centerY, centerZ, radiusX, radiusZ, speed, angle: phase });
}

// 建立海面帆船與浮球
function createSeaProps(scene) {
  const buoyCoords = [
    { x: -17.5, z: 3.5, color: 0xFF5252 },
    { x: 6.5, z: 14.5, color: 0xFFD54F },
    { x: 22.5, z: 6.5, color: 0xFF4081 }
  ];
  buoyCoords.forEach((b, idx) => {
    const buoyGroup = new THREE.Group();
    const floatMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 10, 10),
      new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.4, flatShading: true })
    );
    floatMesh.scale.set(1, 0.7, 1);
    buoyGroup.add(floatMesh);
    buoyGroup.position.set(b.x, -0.52, b.z);
    scene.add(buoyGroup);
    seaProps.push({ mesh: buoyGroup, baseY: -0.52, phase: idx * 1.4, isBoat: false });
  });

  const boatGroup = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.85), new THREE.MeshStandardMaterial({ color: 0x8D6E63 }));
  hull.position.y = 0.2;
  boatGroup.add(hull);
  const sail = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.2, 3), new THREE.MeshStandardMaterial({ color: 0xFFFFFF }));
  sail.scale.set(0.15, 1, 1);
  sail.position.set(0, 1.05, 0);
  boatGroup.add(sail);
  boatGroup.position.set(-15.5, -0.55, 15.5);
  scene.add(boatGroup);
  seaProps.push({ mesh: boatGroup, baseY: -0.55, phase: 0.5, isBoat: true });
}

// 建立海洋生物
function createDolphin(scene, centerX, centerZ, radiusX, radiusZ, speed, phase) {
  const dolphinGroup = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x4FC3F7, roughness: 0.35, flatShading: true });
  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), bodyMat);
  body.scale.set(0.75, 0.75, 2.3);
  dolphinGroup.add(body);
  const tailGroup = new THREE.Group();
  tailGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.22), bodyMat));
  tailGroup.position.set(0, 0, -0.72);
  dolphinGroup.add(tailGroup);
  scene.add(dolphinGroup);
  marineCreatures.push({ type: 'dolphin', mesh: dolphinGroup, tail: tailGroup, centerX, centerZ, radiusX, radiusZ, speed, angle: phase });
}

function createTraveler(scene, isCyclist, waypoints, speed, dollOptions) {
  const doll = createCuteDollFigure({ ...dollOptions, isCyclist });
  doll.rootGroup.position.set(waypoints[0].x, 0.06, waypoints[0].z);
  scene.add(doll.rootGroup);
  travelers.push({ ...doll, waypoints, currentTargetIdx: 1, speed, isCyclist, stridePhase: Math.random() * Math.PI * 2 });
}

function createSurfer(scene, centerX, centerZ, radiusX, radiusZ, speed, boardColor, dollOptions, phaseOffset) {
  const surferGroup = new THREE.Group();
  const boardGeo = new THREE.IcosahedronGeometry(0.65, 1);
  boardGeo.scale(0.55, 0.1, 1.85);
  const board = new THREE.Mesh(boardGeo, new THREE.MeshStandardMaterial({ color: boardColor, roughness: 0.4, flatShading: true }));
  surferGroup.add(board);

  const surferDoll = createCuteDollFigure({ ...dollOptions, isCyclist: false });
  surferDoll.rootGroup.position.set(0, 0.08, 0);
  surferDoll.leftArmPivot.rotation.z = -0.9;
  surferDoll.rightArmPivot.rotation.z = 0.9;
  surferGroup.add(surferDoll.rootGroup);

  scene.add(surferGroup);
  surfers.push({ mesh: surferGroup, centerX, centerZ, radiusX, radiusZ, speed, angle: phaseOffset });
}

function createLuxuryCruiseShip(scene, startX, startZ, travelRangeX, speed) {
  const shipGroup = new THREE.Group();
  const navyMat = new THREE.MeshStandardMaterial({ color: 0x0D47A1, roughness: 0.4 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xFFD54F, roughness: 0.3, metalness: 0.6 });

  const keel = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.7, 3.2), navyMat);
  keel.position.set(0, 0.35, 0);
  shipGroup.add(keel);

  const hull = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.1, 3.4), whiteMat);
  hull.position.set(0, 1.35, 0);
  shipGroup.add(hull);

  const deck1 = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.95, 2.9), whiteMat);
  deck1.position.set(-0.6, 2.35, 0);
  shipGroup.add(deck1);

  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.9, 2.4), whiteMat);
  deck2.position.set(-0.8, 3.25, 0);
  shipGroup.add(deck2);

  const rotorGroup = new THREE.Group();
  rotorGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.03, 0.08), goldMat));
  rotorGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 1.1), goldMat));
  rotorGroup.position.set(4.2, 2.4, 0);
  shipGroup.add(rotorGroup);

  shipGroup.position.set(startX, -0.55, startZ);
  scene.add(shipGroup);
  cruiseShips.push({ mesh: shipGroup, rotor: rotorGroup, startX, startZ, rangeX: travelRangeX, speed, phase: 0 });
}

// 主場景建構函式（整合為一座福隆島嶼）
function buildFulongScene(scene) {
  travelers = [];
  surfers = [];
  cruiseShips = [];
  sharkFishers = [];
  seagulls = [];
  seaProps = [];
  nightclubAnimations = [];
  marineCreatures = [];
  walkableZones = [];
  staticObstacles = [];
  buildingPortals = [];

  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(340, 340),
    new THREE.MeshStandardMaterial({ color: 0x81D4FA, roughness: 0.35, metalness: 0.1 })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.55;
  water.receiveShadow = true;
  scene.add(water);

  // 整合島嶼地形
  createFulongIslandTerrain(scene);

  // 跨海大橋連接外海燈塔礁石島
  createYellowBridge(scene, 11.4, 0.5, 14.4, 1.1);

  // 三大可觸碰關卡建築＋夜店＋燈塔＋便當攤
  createFulongStation(scene, -8.4, -5.4);
  createBeachFeatures(scene, 1.4, 3.8);
  createCaolingTunnel(scene, 9.8, -4.8);
  createBentoStall(scene, -5.2, -6.2, Math.PI / 6);
  createNightclubScene(scene, NIGHTCLUB_CENTER.x, NIGHTCLUB_CENTER.z);
  createLighthouseOutpost(scene, 16.4, 1.4);

  // 5 個福隆知識集章點
  createStampStations(scene);

  // 樹木與椰子樹
  createPolyTree(scene, -11.6, -1.8, false);
  createPolyTree(scene, -10.8, -8.0, true);
  createPalmTree(scene, -2.5, 6.2);
  createPalmTree(scene, 4.5, 6.0);
  createPalmTree(scene, -11.5, 9.2);
  createPolyTree(scene, 12.6, -1.2, false);

  // 路人與單車騎士
  const routeMain = [
    { x: -6.8, z: -2.0 },
    { x: -2.2, z: 0.6 },
    { x: 1.2, z: 1.8 },
    { x: 6.4, z: -1.4 },
    { x: 9.2, z: -2.5 },
    { x: 13.0, z: 0.8 },
    { x: 15.6, z: 1.4 },
    { x: 9.2, z: -2.5 },
    { x: 1.2, z: 1.8 }
  ];
  createTraveler(scene, true, routeMain, 0.042, { shirtColor: 0xE53935, hairColor: 0xFF4081, hasHat: true, hatColor: 0xFDD835, hasBackpack: true, petType: 'dog' });
  createTraveler(scene, false, [...routeMain].reverse(), 0.022, { shirtColor: 0xFDD835, hairColor: 0xBA68C8, hasHat: true, hatColor: 0x26C6DA, petType: 'cat' });

  // 海面衝浪、郵輪、海鷗、海豚
  createSurfer(scene, 0.5, 14.2, 4.8, 1.5, 0.016, 0xFF7043, { shirtColor: 0x1565C0, hairColor: 0xFFEB3B, hasHat: true }, 0);
  createLuxuryCruiseShip(scene, -2.0, 21.0, 14.0, 0.004);
  createSeagull(scene, 0, 6.8, 5, 9.5, 6.0, 0.015, 0);
  createSeagull(scene, 8, 7.2, 2, 7.5, 5.0, 0.018, 2.2);
  createDolphin(scene, -3.5, 16.8, 5.5, 2.2, 0.022, 0);
  createDolphin(scene, 12.0, 14.5, 4.8, 2.4, -0.02, 1.8);
  createSeaProps(scene);

  if (!playerState || !playerState.config) {
    spawnOrUpdatePlayer(scene, {
      nickname: '福隆旅人',
      shirtColor: 0xFF7043,
      hairColor: 0xFF4081,
      hasHat: true,
      hatColor: 0xFDD835,
      hasBackpack: true,
      hasPet: true,
      hasFishingRod: true
    });
  } else {
    spawnOrUpdatePlayer(scene, playerState.config);
  }
}

function updatePlayerCharacter() {
  if (!playerState || !playerState.root) return;

  const p = playerState;
  const pos = p.root.position;
  let moving = false;

  if (p.stageCooldownTimer > 0) {
    p.stageCooldownTimer -= 1;
    if (p.stageCooldownTimer === 0) {
      p.stageCooldownId = null;
    }
  }

  if (p.isOnCruise && cruiseShips.length > 0) {
    const ship = cruiseShips[0];
    const shipPos = ship.mesh.position;
    pos.x = shipPos.x - 1.5;
    pos.y = shipPos.y + 3.72;
    pos.z = shipPos.z + 0.2;
    p.root.rotation.y = ship.mesh.rotation.y;
    p.isSwimming = false;
    p.swimRing.visible = false;
    p.props.boardGroup.visible = false;
  } else {
    if (p.hasTarget && !p.isFishing) {
      const dx = p.targetX - pos.x;
      const dz = p.targetZ - pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.14) {
        p.hasTarget = false;
        p.targetMarker.visible = false;
      } else {
        const onWaterNow = !isPointOnLandOrBridge(pos.x, pos.z);
        const speed = p.isSurfing ? p.surfSpeed : (onWaterNow ? p.swimSpeed : p.walkSpeed);
        const step = Math.min(dist, speed);
        const dirX = dx / dist;
        const dirZ = dz / dist;

        let nextX = pos.x + dirX * step;
        let nextZ = pos.z + dirZ * step;

        const hit = checkObstacleCollision(nextX, nextZ, 0.45);
        if (hit.collided) {
          const slide1X = pos.x - dirZ * step * 0.85;
          const slide1Z = pos.z + dirX * step * 0.85;
          const slide2X = pos.x + dirZ * step * 0.85;
          const slide2Z = pos.z - dirX * step * 0.85;
          if (!checkObstacleCollision(slide1X, slide1Z, 0.45).collided) {
            nextX = slide1X; nextZ = slide1Z; moving = true;
          } else if (!checkObstacleCollision(slide2X, slide2Z, 0.45).collided) {
            nextX = slide2X; nextZ = slide2Z; moving = true;
          } else {
            p.hasTarget = false;
            p.targetMarker.visible = false;
          }
        } else {
          moving = true;
        }

        if (moving) {
          pos.x = nextX;
          pos.z = nextZ;
          p.root.rotation.y = Math.atan2(dirX, dirZ);
        }
      }
    }

    const inWater = !isPointOnLandOrBridge(pos.x, pos.z);
    p.isSwimming = inWater && !p.isSurfing;
    p.swimRing.visible = p.isSwimming;
    if (!inWater && p.isSurfing) {
      p.isSurfing = false;
      p.props.boardGroup.visible = false;
    }

    if (p.isFishing) {
      p.animPhase += 0.08;
      pos.y = inWater ? -0.45 : 0.06;
      p.fishTimer += 1;
      if (p.fishTimer > 110) p.fishBiteReady = true;
      const bob = p.props.bobber;
      if (bob.visible) {
        const jump = p.fishBiteReady ? Math.abs(Math.sin(p.animPhase * 6)) * 0.16 : Math.sin(p.animPhase * 2) * 0.03;
        bob.position.y = -0.45 + jump;
        const tipWorld = new THREE.Vector3(pos.x + Math.sin(p.root.rotation.y) * 0.45, pos.y + 1.15, pos.z + Math.cos(p.root.rotation.y) * 0.45);
        p.props.fishingLine.geometry.setFromPoints([tipWorld, bob.position]);
      }
    } else if (p.isSurfing) {
      p.animPhase += 0.16;
      pos.y = -0.43 + Math.sin(p.animPhase * 1.5) * 0.05;
      p.props.boardGroup.visible = true;
    } else if (p.isDancingClub) {
      p.animPhase += 0.24;
      pos.y = 0.06;
      p.doll.dollGroup.position.y = 0.24 + Math.abs(Math.sin(p.animPhase)) * 0.2;
      p.root.rotation.y += 0.04;
    } else if (inWater) {
      p.animPhase += moving ? 0.24 : 0.1;
      pos.y = -0.45 + Math.sin(p.animPhase * 1.4) * 0.035;
      p.doll.dollGroup.rotation.x = 0.42;
    } else {
      pos.y = 0.06;
      p.doll.dollGroup.rotation.x = 0;
      if (moving) {
        p.animPhase += 0.22;
        const swing = Math.sin(p.animPhase) * 0.65;
        p.doll.leftLegPivot.rotation.x = swing;
        p.doll.rightLegPivot.rotation.x = -swing;
        p.doll.leftArmPivot.rotation.x = -swing * 0.85;
        p.doll.rightArmPivot.rotation.x = swing * 0.85;
        p.doll.dollGroup.position.y = 0.24 + Math.abs(Math.cos(p.animPhase)) * 0.045;
      } else {
        p.doll.leftLegPivot.rotation.x = 0;
        p.doll.rightLegPivot.rotation.x = 0;
        p.doll.dollGroup.position.y = 0.24;
      }
    }
  }

  // 觸碰建築物進入關卡（由 sketch.js 掛載的回呼處理轉場動畫）
  if (typeof onPlayerTouchBuildingStage === 'function') {
    const nearBuilding = findNearbyBuildingStage();
    if (nearBuilding && p.stageCooldownId !== nearBuilding.id) {
      p.stageCooldownId = nearBuilding.id;
      p.stageCooldownTimer = 180;
      p.hasTarget = false;
      p.targetMarker.visible = false;
      onPlayerTouchBuildingStage(nearBuilding);
    }
  }
}

function updateTravelers() {
  stampStations.forEach((st) => {
    st.phase += 0.05;
    if (!st.completed) {
      const pulse = 0.94 + Math.sin(st.phase * 1.6) * 0.08;
      st.hollowOuter.scale.set(pulse, pulse, 1);
      st.floatingHollowRing.position.y = 1.65 + Math.sin(st.phase * 1.8) * 0.14;
      st.floatingHollowRing.rotation.y += 0.025;
    } else {
      st.solidCircle.scale.set(1.04, 1.04, 1);
      st.floatingSolidSphere.position.y = 1.65 + Math.sin(st.phase * 2.0) * 0.1;
      st.floatingSolidSphere.rotation.y += 0.03;
    }
  });

  travelers.forEach((person) => {
    const target = person.waypoints[person.currentTargetIdx];
    const dx = target.x - person.rootGroup.position.x;
    const dz = target.z - person.rootGroup.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < person.speed * 1.5) {
      person.currentTargetIdx = (person.currentTargetIdx + 1) % person.waypoints.length;
    } else {
      person.rootGroup.position.x += (dx / dist) * person.speed;
      person.rootGroup.position.z += (dz / dist) * person.speed;
      person.rootGroup.rotation.y = Math.atan2(dx, dz);
      person.stridePhase += person.isCyclist ? 0.25 : 0.2;
      if (!person.isCyclist) {
        const swing = Math.sin(person.stridePhase) * 0.65;
        person.leftLegPivot.rotation.x = swing;
        person.rightLegPivot.rotation.x = -swing;
        person.dollGroup.position.y = 0.24 + Math.abs(Math.cos(person.stridePhase)) * 0.045;
      }
    }
  });

  surfers.forEach((s) => {
    const prevX = s.centerX + Math.cos(s.angle) * s.radiusX;
    const prevZ = s.centerZ + Math.sin(s.angle) * s.radiusZ;
    s.angle += s.speed;
    const nextX = s.centerX + Math.cos(s.angle) * s.radiusX;
    const nextZ = s.centerZ + Math.sin(s.angle) * s.radiusZ;
    s.mesh.position.set(nextX, -0.46 + Math.sin(s.angle * 4) * 0.07, nextZ);
    s.mesh.rotation.y = Math.atan2(nextX - prevX, nextZ - prevZ);
  });

  cruiseShips.forEach((ship) => {
    ship.phase += ship.speed;
    const prevX = ship.mesh.position.x;
    const nextX = ship.startX + Math.sin(ship.phase) * ship.rangeX;
    ship.mesh.position.x = nextX;
    ship.mesh.rotation.y = nextX >= prevX ? 0 : Math.PI;
    ship.mesh.position.y = -0.55 + Math.sin(ship.phase * 6) * 0.04;
    ship.rotor.rotation.y += 0.35;
  });

  seagulls.forEach((g) => {
    const prevX = g.centerX + Math.cos(g.angle) * g.radiusX;
    const prevZ = g.centerZ + Math.sin(g.angle) * g.radiusZ;
    g.angle += g.speed;
    const nextX = g.centerX + Math.cos(g.angle) * g.radiusX;
    const nextZ = g.centerZ + Math.sin(g.angle) * g.radiusZ;
    g.mesh.position.set(nextX, g.centerY + Math.sin(g.angle * 2) * 0.45, nextZ);
    g.mesh.rotation.y = Math.atan2(nextX - prevX, nextZ - prevZ);
    const flap = Math.sin(g.angle * 14) * 0.55;
    g.leftWing.rotation.z = flap;
    g.rightWing.rotation.z = -flap;
  });

  seaProps.forEach((prop) => {
    prop.phase += 0.035;
    prop.mesh.position.y = prop.baseY + Math.sin(prop.phase * 2) * 0.04;
  });

  nightclubAnimations.forEach((club) => {
    const partyBoost = (playerState && playerState.isDancingClub) ? 1.5 : 1.0;
    club.beatPhase += 0.14 * partyBoost;
    club.discoBall.rotation.y += 0.04 * partyBoost;
    club.clubLogo.rotation.y -= 0.03 * partyBoost;
    const colorIdx = Math.floor(club.beatPhase * 0.7) % club.palette.length;
    club.clubLight.color.setHex(club.palette[colorIdx]);
    club.danceTiles.forEach((t) => {
      const hex = club.palette[(t.index + Math.floor(club.beatPhase * 0.8)) % club.palette.length];
      t.mesh.material.color.setHex(hex);
      t.mesh.material.emissive.setHex(hex);
    });
    club.dancers.forEach((d) => {
      d.doll.rootGroup.position.y = 0.12 + Math.abs(Math.sin(club.beatPhase * 1.8 + d.phase)) * 0.18;
    });
  });

  marineCreatures.forEach((m) => {
    if (m.type === 'dolphin') {
      const prevX = m.centerX + Math.cos(m.angle) * m.radiusX;
      const prevZ = m.centerZ + Math.sin(m.angle) * m.radiusZ;
      m.angle += m.speed;
      const nextX = m.centerX + Math.cos(m.angle) * m.radiusX;
      const nextZ = m.centerZ + Math.sin(m.angle) * m.radiusZ;
      m.mesh.position.set(nextX, -0.35 + Math.max(0, Math.sin(m.angle * 3)) * 0.35, nextZ);
      m.mesh.rotation.y = Math.atan2(nextX - prevX, nextZ - prevZ);
      m.tail.rotation.y = Math.sin(m.angle * 12) * 0.4;
    }
  });

  updatePlayerCharacter();
}