// * 서버(Vercel)는 UTC로 동작해서 startOfDay나 format을 그대로 쓰면 한국 시간 오전 9시에 날짜가 바뀜
const KST_OFFSET = 1000 * 60 * 60 * 9

// * 한국 날짜 (yyyy-MM-dd)
export const toKstDate = (date: Date = new Date()) => new Date(date.getTime() + KST_OFFSET).toISOString().slice(0, 10)

// * 한국 시간으로 오늘이 시작된 시각
export const getKstTodayStart = () => new Date(`${toKstDate()}T00:00:00+09:00`)
