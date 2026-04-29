import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 42,
          position: 'relative',
          overflow: 'hidden',

          // black / grey glass gradient
          background:
            'linear-gradient(135deg, rgba(30,30,30,0.9), rgba(80,80,80,0.85))',

          // depth
          boxShadow:
            'inset 0 1px 2px rgba(255,255,255,0.15), inset 0 -2px 6px rgba(0,0,0,0.6)',
        }}
      >
        {/* top gloss */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '50%',
            borderTopLeftRadius: 42,
            borderTopRightRadius: 42,
            background:
              'linear-gradient(to bottom, rgba(255,255,255,0.25), rgba(255,255,255,0))',
          }}
        />

        {/* inner border */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 42,
            border: '1px solid rgba(255,255,255,0.15)',
          }}
        />

        {/* main letter */}
        <span
          style={{
            position: 'relative',
            color: 'white',
            fontSize: 82, // H sizing
            fontWeight: 700,
            fontFamily: 'serif',
            lineHeight: 1,

            textShadow:
              '0 2px 6px rgba(0,0,0,0.6), 0 0 6px rgba(255,255,255,0.15)',
          }}
        >
          H
        </span>
      </div>
    ),
    { ...size }
  )
}