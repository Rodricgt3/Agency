export const platforms = [{name:'Sitios web',edge:'#155B9B',face:'#387DED',shape:'M50 4A46 46 0 1 0 50 96A46 46 0 1 0 50 4Z'},{name:'TikTok',edge:'#12686D',face:'#FFFFFF',shape:'M49 4H65C67 17 76 25 90 26V44C81 44 72 41 65 36V68C65 85 53 96 37 96S8 84 8 68S20 39 37 39H43V57H37A11 11 0 1 0 49 68Z'},{name:'Kick',edge:'#217807',face:'#53FC18',shape:'M10 5H36V34H45V25H54V15H63V5H90V33H81V42H72V58H81V67H90V95H63V85H54V75H45V66H36V95H10Z'},{name:'Twitch',edge:'#5223A4',face:'#9146FF',shape:'M7 21L23 5H95V58L72 81H54L38 95H24V81H7Z'},{name:'YouTube',edge:'#8F001C',face:'#FF0033',shape:'M7 25Q10 16 23 15Q50 12 77 15Q90 16 93 25Q99 50 93 75Q90 84 77 85Q50 88 23 85Q10 84 7 75Q1 50 7 25Z'},
  {name:'Instagram',edge:'#8d245f',face:'#d33283',shape:'M29 6H71A23 23 0 0 1 94 29V71A23 23 0 0 1 71 94H29A23 23 0 0 1 6 71V29A23 23 0 0 1 29 6Z'}]

export function PlatformIcon({ index, depth = 0, front = true }: { index: number; depth?: number; front?: boolean }) {
  const icon = platforms[index]
  return <svg className="platform-icon" viewBox="0 0 100 100" role={front ? 'img' : undefined}
    aria-label={front ? icon.name : undefined} aria-hidden={front ? undefined : true}
    style={{ transform: `translateZ(${depth}cqmin)` }}>
    {front && index === 1 && <>
      <path d={icon.shape} fill="#25f4ee" transform="translate(-4 2)" />
      <path d={icon.shape} fill="#fe2c55" transform="translate(4 4)" />
    </>}
    <path d={icon.shape} fill={front ? icon.face : icon.edge} />
    {front && index === 0 && <g fill="none" stroke="white" strokeWidth="3.5">
      <circle cx="50" cy="50" r="34" /><ellipse cx="50" cy="50" rx="16" ry="34" /><path d="M16 50H84M23 31H77M23 69H77" />
    </g>}
    {front && index === 3 && <><path d="M27 12H87V54L73 68H53L40 80V68H27Z" fill="white" /><path d="M54 28V48M72 28V48" stroke="#9146ff" strokeWidth="7" /></>}
    {front && index === 5 && <>
      <rect x="22" y="22" width="56" height="56" rx="16" fill="none" stroke="white" strokeWidth="5.5" />
      <circle cx="50" cy="50" r="13" fill="none" stroke="white" strokeWidth="5.5" />
      <circle cx="66" cy="34" r="4" fill="white" />
    </>}
    {front && index === 4 && <path d="M43 34L69 50L43 66Z" fill="white" />}
  </svg>
}
