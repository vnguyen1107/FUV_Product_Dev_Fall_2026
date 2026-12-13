import React from 'react'

// Line icons drawn for this prototype (24×24, stroke). Not MoMo's icon files.
const S = ({ children, size = 24, sw = 1.8, color = 'currentColor', fill = 'none', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={sw}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>{children}</svg>
)

export const IBack = (p) => <S {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></S>
export const IStar = ({ filled, ...p }) => <S {...p} fill={filled ? 'currentColor' : 'none'}><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" /></S>
export const IHeadset = (p) => (
  <S {...p}><path d="M5 13v-1a7 7 0 0114 0v1" /><rect x="3.5" y="12" width="4" height="6" rx="1.5" /><rect x="16.5" y="12" width="4" height="6" rx="1.5" />
    <path d="M18.5 18c0 1.7-1.6 2.5-4 2.5h-1.5" /><path d="M9.5 9.5h5" /></S>
)
export const IHome = (p) => <S {...p}><path d="M4 11l8-6.5 8 6.5M6 9.5V19.5h4.5v-5h3v5H18V9.5" /></S>
export const IEdit = (p) => <S {...p}><path d="M11 4.5H6a1.5 1.5 0 00-1.5 1.5v12A1.5 1.5 0 006 19.5h12a1.5 1.5 0 001.5-1.5v-5" /><path d="M17.5 3.5l3 3L12 15H9v-3z" /></S>
export const IImage = (p) => <S {...p}><rect x="4" y="4.5" width="16" height="15" rx="2" /><path d="M4 16l4.5-4.5 4 4 2.5-2.5 5 5" /><circle cx="15.5" cy="9" r="1.3" /></S>
export const IPencil = (p) => <S {...p}><path d="M15.5 4.5l4 4L9 19H5v-4z" /><path d="M13.5 6.5l4 4" /></S>
export const IClose = (p) => <S {...p}><path d="M6 6l12 12M18 6L6 18" /></S>
export const IChevron = (p) => <S {...p}><path d="M9.5 6l6 6-6 6" /></S>
export const IPlusCircle = (p) => <S {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 8v8M8 12h8" /></S>
export const IPlus = (p) => <S {...p}><path d="M12 5v14M5 12h14" /></S>
export const IManage = (p) => <S {...p}><path d="M4 6h11M4 12h8M4 18h11M18.5 5v13M15.5 15l3 3 3-3" /></S>
export const ICalendar = (p) => <S {...p}><rect x="4" y="5.5" width="16" height="14.5" rx="1.5" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /><path d="M8 14h.01M12 14h.01M16 14h.01" /></S>
export const IDots = (p) => <S {...p} fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.9" /><circle cx="12" cy="12" r="1.9" /><circle cx="19" cy="12" r="1.9" /></S>
export const IGrid = (p) => <S {...p}><rect x="4" y="4" width="6.5" height="6.5" rx="3" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="3" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="3" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="3" /></S>
export const IGopRut = (p) => <S {...p}><path d="M10 4.5H5.5a1 1 0 00-1 1v13a1 1 0 001 1H10" /><path d="M9 12h10.5M16 8.5l3.5 3.5-3.5 3.5" /><path d="M19.5 4.5v15" /></S>
export const ITransfer = (p) => <S {...p}><path d="M4.5 12a7.5 7.5 0 1013 -5.1" /><path d="M17.5 3.5v3.5H14" /><path d="M13.6 9.6c-.4-.6-1-.9-1.8-.9-1 0-1.8.6-1.8 1.4 0 1.9 3.8 1 3.8 2.9 0 .8-.8 1.5-2 1.5-.8 0-1.5-.4-1.9-1M11.8 7.5v1.2M11.8 14.5v1.2" /></S>
export const IMoneyIn = (p) => <S {...p}><path d="M4 14v3.5a2 2 0 002 2h12a2 2 0 002-2V14" /><path d="M12 4v10.5M8.2 10.8L12 14.6l3.8-3.8" /></S>
export const IMoneyOut = (p) => <S {...p}><path d="M4 14v3.5a2 2 0 002 2h12a2 2 0 002-2V14" /><path d="M12 14.5V4M8.2 7.8L12 4l3.8 3.8" /></S>
export const IChat = (p) => <S {...p}><path d="M5 5.5h14a1 1 0 011 1v9a1 1 0 01-1 1h-8l-4 3v-3H5a1 1 0 01-1-1v-9a1 1 0 011-1z" /></S>
export const IHeartChat = (p) => <S {...p} fill="currentColor" stroke="none"><path d="M5 4h14a2 2 0 012 2v9a2 2 0 01-2 2h-6.5L8 20.5V17H5a2 2 0 01-2-2V6a2 2 0 012-2zm7 10.2l3-2.9a1.8 1.8 0 00-2.6-2.5l-.4.4-.4-.4a1.8 1.8 0 00-2.6 2.5z" /></S>
export const ILike = ({ filled, ...p }) => <S {...p} fill={filled ? 'currentColor' : 'none'}><path d="M7.5 10.5v9H4.5v-9zM7.5 10.5l3.8-6.2c1.4 0 2.2 1 2 2.3l-.6 3.4h5.2c1.1 0 1.9 1 1.7 2.1l-1.2 6.2c-.2.9-.9 1.5-1.8 1.5H7.5" /></S>
export const IScan = (p) => <S {...p}><path d="M4 9V6a2 2 0 012-2h3M15 4h3a2 2 0 012 2v3M20 15v3a2 2 0 01-2 2h-3M9 20H6a2 2 0 01-2-2v-3M7 12h10" /></S>
export const IHistory = (p) => <S {...p}><path d="M4.5 12a7.5 7.5 0 107.5-7.5A7.6 7.6 0 005.6 8" /><path d="M5 4.5V8h3.5M12 8v4.5l3 2" /></S>
export const IGift = (p) => <S {...p}><path d="M5 10h14v9.5a1 1 0 01-1 1H6a1 1 0 01-1-1z" /><path d="M3.5 7h17v3h-17zM12 7v13.5M12 7c-1-2.5-4.5-3.5-4.5-1.3C7.5 7 12 7 12 7zm0 0c1-2.5 4.5-3.5 4.5-1.3C16.5 7 12 7 12 7z" /></S>
export const ISettings = (p) => <S {...p}><circle cx="12" cy="12" r="3" /><path d="M12 2.8l2 1.2 2.3-.2 1.2 2 2 1.1-.2 2.3L20.5 11v2l-1.2 1.8.2 2.3-2 1.1-1.2 2-2.3-.2-2 1.2-2-1.2-2.3.2-1.2-2-2-1.1.2-2.3L3.5 13v-2l1.2-1.8-.2-2.3 2-1.1 1.2-2 2.3.2z" /></S>
export const IFunds = (p) => (
  <S {...p}><circle cx="12" cy="6" r="2.2" /><circle cx="6.5" cy="8" r="2" /><circle cx="17.5" cy="8" r="2" />
    <path d="M3.5 14c0-2 1.3-3.4 3-3.4M20.5 14c0-2-1.3-3.4-3-3.4" /><circle cx="12" cy="14.5" r="5" /><path d="M13.3 12.8c-.3-.4-.8-.6-1.3-.6-.8 0-1.4.4-1.4 1 0 1.4 2.8.7 2.8 2.1 0 .6-.6 1.1-1.5 1.1-.6 0-1.1-.3-1.4-.7M12 11.3v.9M12 16.5v.9" /></S>
)
export const ICommunity = (p) => <S {...p}><rect x="4" y="4.5" width="16" height="11" rx="1.5" /><path d="M7 19.5h10M9.5 15.5v4M14.5 15.5v4M4 8h3" /></S>
export const IClearCircle = (p) => <S {...p} fill="#8a8a8f" stroke="none"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></S>
export const IBackspace = (p) => <S {...p}><path d="M9 5.5h10.5a1 1 0 011 1v11a1 1 0 01-1 1H9L3.5 12z" /><path d="M11.5 9.5l5 5M16.5 9.5l-5 5" /></S>
export const ICheck = (p) => <S {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></S>

// Utility icons ("Danh sách tiện ích")
export const UReminder = (p) => <S {...p}><rect x="3.5" y="4.5" width="17" height="12" rx="1.5" /><path d="M8 16.5l-2 3.5 5-3.5" /><path d="M13.6 8.2c-.4-.5-1-.8-1.7-.8-.9 0-1.6.5-1.6 1.2 0 1.7 3.4.9 3.4 2.6 0 .7-.7 1.3-1.7 1.3-.7 0-1.3-.4-1.7-.9M12 6.2v1.2M12 13.2v1.2" /></S>
export const UWithdrawReq = (p) => <S {...p}><path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15z" /><path d="M10 20.5a2 2 0 004 0M13.4 10c-.3-.4-.8-.7-1.4-.7-.8 0-1.4.4-1.4 1 0 1.5 2.9.8 2.9 2.2 0 .6-.6 1.1-1.5 1.1-.6 0-1.1-.3-1.4-.7" /></S>
export const UGoal = (p) => <S {...p}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /><path d="M12 9.8l.7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1 1.5-.2z" fill="currentColor" /></S>
export const UQR = (p) => <S {...p}><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><path d="M14 14h2v2h-2zM18 14h2M14 18h2M18 18h2v2M16 16h2v2" /><path d="M6.5 6.5h1v1h-1zM16.5 6.5h1v1h-1zM6.5 16.5h1v1h-1z" fill="currentColor" /></S>
export const UList = (p) => <S {...p}><path d="M5.5 12a7 7 0 107-7 7 7 0 00-6 3.4" /><path d="M5 4.5v4h4" /><path d="M12.5 8.5V12l2.5 2" /><path d="M5.8 15.2c-.3-.4-.7-.6-1.2-.6" /></S>
export const IBankSrc = (p) => <S {...p}><path d="M3.5 9.5L12 4.5l8.5 5" /><path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7" /><path d="M3.5 19.5h17" /></S>
export const ITuiThanTai = (p) => <S {...p}><path d="M8.5 7.5h7" /><path d="M9.5 7.5L8 4.5h8l-1.5 3" /><path d="M8.5 7.5C5 10 4 13.5 4.8 16.4 5.5 19 8 20.5 12 20.5s6.5-1.5 7.2-4.1C20 13.5 19 10 15.5 7.5" /><path d="M13.6 11.6c-.3-.5-.9-.8-1.6-.8-.9 0-1.6.5-1.6 1.2 0 1.6 3.3.9 3.3 2.5 0 .7-.7 1.2-1.7 1.2-.7 0-1.3-.3-1.6-.8M12 9.9v.9M12 15.7v.9" /></S>
export const ISplit = (p) => <S {...p}><circle cx="12" cy="5.5" r="3" /><path d="M12 8.5v3.5M12 12H5.5v3M12 12h6.5v3M12 12v3" /><rect x="3" y="15.5" width="5" height="5" rx="1.3" /><rect x="9.5" y="15.5" width="5" height="5" rx="1.3" /><rect x="16" y="15.5" width="5" height="5" rx="1.3" /></S>
export const UPay = (p) => <S {...p}><rect x="3.5" y="5.5" width="17" height="12" rx="2" /><path d="M3.5 9.5h17M7 14h4" /><circle cx="17" cy="17" r="3.5" fill="#fff" /><path d="M15.5 17l1 1 2-2" /></S>
export const UPerk = (p) => <S {...p}><path d="M5 11h14v8.5a1 1 0 01-1 1H6a1 1 0 01-1-1z" /><path d="M4 8h16v3H4zM12 8v12.5M9 4.5c1.2 0 3 1.6 3 3.5M15 4.5c-1.2 0-3 1.6-3 3.5" /><path d="M3 14.5c2 0 4 .8 5 2" /></S>

// Version A utilities
export const UAuto = (p) => <S {...p}><path d="M4.5 10a7.5 7.5 0 0113.3-3.5L20 9" /><path d="M20 4.5V9h-4.5" /><path d="M19.5 14a7.5 7.5 0 01-13.3 3.5L4 15" /><path d="M4 19.5V15h4.5" /><path d="M13.4 10.2c-.3-.4-.8-.7-1.4-.7-.8 0-1.4.4-1.4 1 0 1.5 2.9.8 2.9 2.2 0 .6-.6 1.1-1.5 1.1-.6 0-1.1-.3-1.4-.7M12 8.3v1.2M12 14.5v1.2" /></S>
export const UStreak = (p) => <S {...p}><path d="M12.5 3c.8 2.6 4.5 4.6 4.5 9a5 5 0 01-10 0c0-2.6 1.5-4.4 3-5.6-.2 1.8.8 2.9 1.6 2.6-.8-2.2.2-4.6.9-6z" /><path d="M4 20.5h16" /></S>
// Cảnh báo số dư: a bell with a small level line under it (original icon).
export const UAlert = (p) => <S {...p}><path d="M6.5 15.5V11a5.5 5.5 0 0111 0v4.5l1.5 2h-14z" /><path d="M10.2 20a1.9 1.9 0 003.6 0" /><path d="M12 3.5v2" /><path d="M10 11.5h4" /></S>
export const UWidget = (p) => <S {...p}><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><rect x="8.5" y="6" width="7" height="4.5" rx="1" /><rect x="8.5" y="12.5" width="3" height="3" rx=".8" /><rect x="12.5" y="12.5" width="3" height="3" rx=".8" /><path d="M10.5 19h3" /></S>
