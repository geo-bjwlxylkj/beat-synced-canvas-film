// Frame numbers are zero-based, ends exclusive. All boundaries sit on the beat grid 15k+2.
const TOTAL_FRAMES = 180;                       // 6.00 s @ 30 fps
const SHOTS = [
  [0, 77, "开场", "黑场光点 → 纸色圆自中心铺满，77 帧接住字卡"],
  [77, 137, "字卡", "每拍一张，77 / 92 / 107 / 122；文理红底带压重音；132–137 整页抬起"],
  [137, 180, "落版", "红底标题与英文行，172–180 渐隐"]
];
const COPY = {
  title: "逐拍成片",
  en: "BEAT-SYNCED CANVAS FILM",
  words: ["逐帧", "卡点", "纸感", "成片"]
};
