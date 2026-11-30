import { useTranslation } from 'react-i18next';
import type { MuscleArea } from '../data/exercises';

type ExerciseMuscleMapProps = {
  focus: MuscleArea;
  view: 'front' | 'back';
  compact?: boolean;
};

export default function ExerciseMuscleMap({
  focus,
  view,
  compact = false,
}: ExerciseMuscleMapProps) {
  const { t } = useTranslation();
  const muscle = (area: MuscleArea, className = '') =>
    `anatomy-muscle ${focus === area ? 'is-highlighted' : ''} ${className}`.trim();

  return (
    <div className={`exercise-anatomy ${compact ? 'compact' : ''}`}>
      <svg
        viewBox="0 0 220 330"
        role="img"
        aria-label={t('Schema anatomico con evidenziazione muscolare')}
      >
        <defs>
          <linearGradient id="anatomySkin" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#f0f2f2" />
            <stop offset="1" stopColor="#aab3b7" />
          </linearGradient>
        </defs>

        {/* Silhouette neutra: anatomia stilizzata, non in scala clinica. */}
        <g className="anatomy-silhouette" fill="url(#anatomySkin)" stroke="#7f8a90" strokeWidth="1.2" strokeLinejoin="round">
          <ellipse cx="110" cy="25" rx="15" ry="19" />
          <path d="M101 43 L101 54 L119 54 L119 43 Z" />
          <path d="M88 53 Q75 55 68 67 L55 115 Q53 124 61 128 L69 131 L83 91 L87 139 L81 194 L94 198 L102 145 L110 149 L118 145 L126 198 L139 194 L133 139 L137 91 L151 131 L159 128 Q167 124 165 115 L152 67 Q145 55 132 53 L121 51 L99 51 Z" />
          <path d="M69 68 Q57 70 52 88 L38 140 Q35 150 43 154 Q51 157 55 148 L75 103 Z" />
          <path d="M151 68 Q163 70 168 88 L182 140 Q185 150 177 154 Q169 157 165 148 L145 103 Z" />
          <path d="M91 193 L105 195 L101 256 L96 296 Q94 305 85 304 Q77 302 80 293 L85 252 Z" />
          <path d="M115 195 L129 193 L135 252 L140 293 Q143 302 135 304 Q126 305 124 296 L119 256 Z" />
          <path d="M85 300 Q91 298 96 302 L94 319 Q90 324 79 321 L73 318 Q72 314 77 310 Z" />
          <path d="M124 302 Q129 298 135 300 L143 310 Q148 314 147 318 L141 321 Q130 324 126 319 Z" />
        </g>

        {view === 'front' ? (
          <g stroke="#747f84" strokeWidth="1" strokeLinejoin="round">
            {/* Spalle e petto */}
            <path className={muscle('shoulders')} d="M72 66 Q78 54 91 58 Q99 63 94 78 Q86 91 74 87 Q67 82 72 66 Z" />
            <path className={muscle('shoulders')} d="M148 66 Q142 54 129 58 Q121 63 126 78 Q134 91 146 87 Q153 82 148 66 Z" />
            <path className={muscle('chest')} d="M91 70 Q101 62 109 71 L108 94 Q99 101 87 90 Q83 80 91 70 Z" />
            <path className={muscle('chest')} d="M129 70 Q119 62 111 71 L112 94 Q121 101 133 90 Q137 80 129 70 Z" />
            {/* Braccia */}
            <path className={muscle('biceps')} d="M72 91 Q80 91 82 105 L75 133 Q68 138 65 127 Z" />
            <path className={muscle('biceps')} d="M148 91 Q140 91 138 105 L145 133 Q152 138 155 127 Z" />
            <path className={muscle('forearms')} d="M63 137 Q70 133 76 139 L66 178 Q61 182 56 176 Z" />
            <path className={muscle('forearms')} d="M157 137 Q150 133 144 139 L154 178 Q159 182 164 176 Z" />
            {/* Addome */}
            <path className={muscle('abs')} d="M99 100 Q110 96 121 100 L124 143 Q118 151 110 149 Q102 151 96 143 Z" />
            <path d="M110 101 L110 147 M98 113 L122 113 M97 126 L123 126 M98 138 L122 138" fill="none" stroke="#7c878c" strokeWidth="1.2" />
            {/* Quadricipiti e polpacci anteriori */}
            <path className={muscle('quads')} d="M91 151 Q101 148 108 154 L104 216 Q98 227 89 216 L85 177 Z" />
            <path className={muscle('quads')} d="M129 151 Q119 148 112 154 L116 216 Q122 227 131 216 L135 177 Z" />
            <path className={muscle('calves')} d="M88 225 Q96 221 101 228 L96 278 Q91 284 85 276 Z" />
            <path className={muscle('calves')} d="M132 225 Q124 221 119 228 L124 278 Q129 284 135 276 Z" />
          </g>
        ) : (
          <g stroke="#747f84" strokeWidth="1" strokeLinejoin="round">
            {/* Trapezio, dorsali, deltoidi posteriori */}
            <path className={muscle('back')} d="M94 57 L110 66 L126 57 L134 91 L110 112 L86 91 Z" />
            <path className={muscle('shoulders')} d="M72 66 Q78 54 91 58 Q99 63 94 78 Q86 91 74 87 Q67 82 72 66 Z" />
            <path className={muscle('shoulders')} d="M148 66 Q142 54 129 58 Q121 63 126 78 Q134 91 146 87 Q153 82 148 66 Z" />
            <path className={muscle('back')} d="M88 91 Q98 88 107 102 L104 145 Q94 153 85 139 Z" />
            <path className={muscle('back')} d="M132 91 Q122 88 113 102 L116 145 Q126 153 135 139 Z" />
            {/* Tricipiti e avambracci */}
            <path className={muscle('triceps')} d="M72 91 Q80 91 82 105 L75 133 Q68 138 65 127 Z" />
            <path className={muscle('triceps')} d="M148 91 Q140 91 138 105 L145 133 Q152 138 155 127 Z" />
            <path className={muscle('forearms')} d="M63 137 Q70 133 76 139 L66 178 Q61 182 56 176 Z" />
            <path className={muscle('forearms')} d="M157 137 Q150 133 144 139 L154 178 Q159 182 164 176 Z" />
            {/* Glutei, femorali, polpacci */}
            <path className={muscle('glutes')} d="M88 147 Q99 141 109 151 L107 183 Q98 193 87 181 Z" />
            <path className={muscle('glutes')} d="M132 147 Q121 141 111 151 L113 183 Q122 193 133 181 Z" />
            <path className={muscle('hamstrings')} d="M91 187 Q100 181 107 189 L103 244 Q96 252 88 239 Z" />
            <path className={muscle('hamstrings')} d="M129 187 Q120 181 113 189 L117 244 Q124 252 132 239 Z" />
            <path className={muscle('calves')} d="M88 248 Q97 242 102 251 L96 281 Q91 287 85 278 Z" />
            <path className={muscle('calves')} d="M132 248 Q123 242 118 251 L124 281 Q129 287 135 278 Z" />
          </g>
        )}

        <g fill="none" stroke="#717d82" strokeWidth="1" opacity=".8">
          <path d="M110 55 L110 64" />
          <path d="M107 154 L110 149 L113 154" />
          <path d="M89 184 L104 184 M116 184 L131 184" />
        </g>
      </svg>
      {!compact && (
        <span className="exercise-anatomy-label">
          {view === 'front' ? t('VISTA ANTERIORE') : t('VISTA POSTERIORE')}
        </span>
      )}
    </div>
  );
}
