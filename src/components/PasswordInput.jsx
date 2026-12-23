import { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

/**
 * Password input with a centered show/hide visibility toggle button.
 */
export default function PasswordInput({
    leftIcon = null,
    style = {},
    containerStyle = {},
    buttonColor = '#64748b',
    iconSize = 18,
    ...props
}) {
    const [visible, setVisible] = useState(false);

    return (
        <div style={{ position: 'relative', width: '100%', ...containerStyle }}>
            {leftIcon}
            <input
                {...props}
                type={visible ? 'text' : 'password'}
                style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    paddingRight: '44px',
                    ...style,
                }}
            />
            <button
                type="button"
                aria-label={visible ? 'Hide password' : 'Show password'}
                title={visible ? 'Hide password' : 'Show password'}
                onClick={() => setVisible((prev) => !prev)}
                style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    padding: '4px',
                    margin: 0,
                    cursor: 'pointer',
                    color: buttonColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1,
                    zIndex: 2,
                }}
            >
                {visible ? <FiEyeOff size={iconSize} /> : <FiEye size={iconSize} />}
            </button>
        </div>
    );
}
