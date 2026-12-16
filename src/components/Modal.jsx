import { useLayoutEffect, useRef } from 'react';

export default function Modal({ label, onDismiss, children, className = '' }) {
    const ref = useRef(null);
    useLayoutEffect(() => {
        const dialog = ref.current;
        const previous = document.body.style.overflow;
        dialog.showModal();
        document.body.style.overflow = 'hidden';
        return () => {
            dialog.close();
            document.body.style.overflow = previous;
        };
    }, []);
    return (
        <dialog ref={ref} aria-label={label} className={'m-auto border-none bg-transparent text-text-primary backdrop:bg-black/45 ' + className}
            onCancel={e => { e.preventDefault(); onDismiss(); }}
            onClick={e => { if (e.target === e.currentTarget) onDismiss(); }}>
            {children}
        </dialog>
    );
}
