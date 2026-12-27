import type { ComponentProps, PropsWithChildren } from 'react'

// Use the published React95 / Pippo styles verbatim, including its generated
// class names. windows.css contains the CSS rules for each original state.
type ButtonProps = ComponentProps<'button'> & {
  size?: 'sm' | 'lg'
  active?: boolean
  square?: boolean
  fullWidth?: boolean
}

export function Button({ size, square, active, fullWidth, className, disabled, onClick, ...props }: ButtonProps) {
  const theme = fullWidth ? (active ? 'xfzFv' : 'bDXXRb')
    : size === 'lg' ? (active ? 'cOPkml' : 'kWTYOz')
    : square ? (disabled ? 'JbkGC' : active ? 'iQFBIM' : 'eIYafd')
    : active ? 'cYiusF' : 'kTonvQ'
  // React95 leaves disabled controls in the tab sequence.
  return <button type="button" className={['Button__StyledButton-aeh8v3-0', theme, className].filter(Boolean).join(' ')}
    aria-disabled={disabled || undefined} onClick={disabled ? undefined : onClick} {...props} />
}

export function Window({ shadow, children, style }: PropsWithChildren<{ shadow: boolean, style?: React.CSSProperties }>) {
  return <div className={'Window__StyledWindow-sc-183z2c8-0 ' + (shadow ? 'EIBRw' : 'boibyX')} style={style}>{children}</div>
}

export function WindowHeader({ focused, trash, className, ...props }: ComponentProps<'div'> & { focused: boolean, trash?: boolean }) {
  const theme = !focused ? 'cEfmRQ' : trash ? 'kgsigI' : 'bztgen'
  return <div className={['WindowHeader__SlyledWindowHeader-fk6jm7-0', theme, className].filter(Boolean).join(' ')} {...props} />
}

export function WindowContent({ visible, children }: PropsWithChildren<{ visible: boolean }>) {
  return <div className="WindowContent__StyledWindowContent-xyx3xs-0 imdIpN" style={{ display: visible ? 'block' : 'none' }}>{children}</div>
}

export function Cutout({ shadow = true, className, ...props }: ComponentProps<'div'> & { shadow?: boolean }) {
  return <div className={['Cutout__StyledCutout-sc-14364r1-0', shadow ? 'kyqgaG' : 'nTpjh', className].filter(Boolean).join(' ')} {...props} />
}

export function Anchor(props: ComponentProps<'a'>) {
  return <a className="Anchor__StyledAnchor-vm2byl-0 bzbIOk" style={{ color: '#000000', textDecoration: 'none' }} {...props} />
}
