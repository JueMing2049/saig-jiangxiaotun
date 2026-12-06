import { Sound, Storage, signal } from "nsh";
import tapUrl from "../assets/sounds/tap.wav";

/** 音效开关：默认开，本机记住。 */
export const soundsOn = signal(true);
void Storage.getItem("jxt.sound").then((v) => { if (v === "off") soundsOn.set(false); }, () => {});

let tap: Sound | null = null;
void Sound.available().then((ok) => {
  if (!ok) return;
  Sound.load(tapUrl as unknown as string).then((s) => { tap = s; }, () => {});
}, () => {});

/** 按钮点击的轻音：音量很低，只做触感补充。 */
export function playTap(): void {
  if (!soundsOn()) return;
  tap?.play({ volume: 0.32 });
}

export function setSounds(on: boolean): void {
  soundsOn.set(on);
  void Storage.setItem("jxt.sound", on ? "on" : "off");
  if (on) tap?.play({ volume: 0.32 });
}
