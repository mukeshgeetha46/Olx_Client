import { useEffect, useState } from 'react';
import { useController, useWatch } from 'react-hook-form';
import { apiErrorMessage } from '../api/http.js';
import { marketplace } from '../api/marketplace.js';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function LocationPicker({ control, setValue, getValues, clearErrors, savedLocation }) {
  const { t } = useLanguage();
  const { field: { onBlur, ...field }, fieldState: { error } } = useController({
    control, name: 'location',
    rules: { validate: (value) => Boolean(value.trim() && (getValues('locationToken') || value.trim() === savedLocation)) || 'Select a location from the suggestions.' },
  });
  const token = useWatch({ control, name: 'locationToken' });
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(-1);
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const query = field.value.trim();
  const searching = open && query.length >= 2 && !token && query !== savedLocation;
  const current = searching && result?.query === query && result.attempt === attempt ? result : null;
  const options = current?.options ?? [];
  const showList = searching && options.length > 0;

  useEffect(() => {
    if (!searching) return;
    const request = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const options = await marketplace.locations(query, request.signal);
        if (!request.signal.aborted) setResult({ query, attempt, options });
      } catch (failure) {
        if (!request.signal.aborted) setResult({ query, attempt, error: apiErrorMessage(failure) });
      }
    }, 450);
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [query, searching, attempt]);

  function close() {
    setOpen(false);
    setIndex(-1);
  }

  function select(option) {
    setValue('locationToken', option.token);
    field.onChange(option.label);
    clearErrors('location');
    close();
  }

  function onKeyDown(event) {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      close();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!searching && (token || query.length < 2 || query === savedLocation)) return;
      event.preventDefault();
      setOpen(true);
      if (!showList) return;
      const next = event.key === 'ArrowDown' ? (index + 1) % options.length : (index <= 0 ? options.length - 1 : index - 1);
      setIndex(next);
      document.getElementById(`location-option-${next}`)?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter' && showList && options[index]) {
      event.preventDefault();
      select(options[index]);
    }
  }

  return (
    <div className="stitch-location" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        onBlur();
        close();
      }
    }}>
      <label className="block" htmlFor="ad-location">{t('Location')}</label>
      <input
        {...field} id="ad-location" className="field" role="combobox" autoComplete="off" aria-autocomplete="list"
        aria-expanded={showList} aria-controls={showList ? 'ad-location-options' : undefined}
        aria-activedescendant={showList && options[index] ? `location-option-${index}` : undefined}
        aria-invalid={Boolean(error)} aria-describedby={error ? 'ad-location-help ad-location-error' : 'ad-location-help'}
        placeholder={t('e.g. Adyar, Chennai')} maxLength={150}
        onFocus={() => setOpen(true)} onKeyDown={onKeyDown}
        onChange={(event) => {
          setValue('locationToken', '');
          field.onChange(event);
          setIndex(-1);
          setResult(null);
          setOpen(true);
        }}
      />
      <p id="ad-location-help">{t(token ? 'Location confirmed.' : 'Type a city or neighborhood in India and choose a suggestion.')}</p>
      {error && <p id="ad-location-error" role="alert" className="stitch-location-error">{t(error.message)}</p>}
      {searching && (
        <div className="stitch-location-results">
          {showList ? (
            <ul id="ad-location-options" role="listbox" aria-label={t('Location suggestions')}>
              {options.map((option, position) => (
                <li key={option.label} id={`location-option-${position}`} role="option" aria-selected={position === index}
                  onMouseDown={(event) => event.preventDefault()} onClick={() => select(option)}>
                  {option.label}
                </li>
              ))}
            </ul>
          ) : (
            <p role="status">{current?.error ? t(current.error) : t(current ? 'No matching places. Try a nearby city.' : 'Searching for places…')}</p>
          )}
          {current?.error && <button className="stitch-link" type="button" onClick={() => setAttempt((value) => value + 1)}>{t('Try again')}</button>}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
        </div>
      )}
    </div>
  );
}
