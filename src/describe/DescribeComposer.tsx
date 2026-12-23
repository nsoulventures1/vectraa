import { DESCRIBE_PRIVACY_NOTE } from './copy';
import { DESCRIBE_LIMITS } from './messages';
import { DESCRIBE_STYLES, DESCRIBE_STYLE_LABEL, type DescribeStyle } from './styles';

export function DescribeComposer({
  prompt,
  style,
  busy,
  disabled,
  onPrompt,
  onStyle,
  onGenerate,
  progress,
}: {
  prompt: string;
  style: DescribeStyle;
  busy: boolean;
  disabled: boolean;
  onPrompt: (value: string) => void;
  onStyle: (style: DescribeStyle) => void;
  onGenerate: () => void;
  progress?: string | null;
}) {
  const ready = prompt.trim().length >= DESCRIBE_LIMITS.minPromptLength;
  return <form className="describe" onSubmit={(event) => { event.preventDefault(); if (!busy && !disabled && ready) onGenerate(); }}>
    <label htmlFor="describe-prompt">Describe what you want</label>
    <div className="describeRow">
      <input
        id="describe-prompt"
        name="prompt"
        value={prompt}
        maxLength={DESCRIBE_LIMITS.maxPromptLength}
        placeholder="minimal coffee cup logo"
        autoComplete="off"
        disabled={busy || disabled}
        onChange={(event) => onPrompt(event.target.value)}
      />
      <button className="primary" type="submit" disabled={busy || disabled || !ready}>{busy ? 'Drawing…' : 'Generate'}</button>
    </div>
    <div className="pills describeStyles" role="radiogroup" aria-label="Style">
      {DESCRIBE_STYLES.map((item) => <button
        key={item}
        type="button"
        role="radio"
        aria-checked={style === item}
        className={style === item ? 'selected' : ''}
        disabled={busy || disabled}
        onClick={() => onStyle(item)}
      >{DESCRIBE_STYLE_LABEL[item]}</button>)}
    </div>
    {progress && <p className="describeProgress" role="status">{progress}</p>}
    <p className="describePrivacy">{DESCRIBE_PRIVACY_NOTE}</p>
  </form>;
}
