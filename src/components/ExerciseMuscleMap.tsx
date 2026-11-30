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

  const muscle = (area: MuscleArea) =>
    `anatomy-muscle ${focus === area ? 'is-highlighted' : ''}`;

  const mirror = (d: string) => d;

  return (
    <div className={`exercise-anatomy ${compact ? 'compact' : ''}`}>
      <svg
        viewBox="0 0 220 330"
        role="img"
        aria-label={t('Schema anatomico con evidenziazione muscolare')}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="anatomySkin" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#dce1e3" />
            <stop offset="100%" stopColor="#aeb8bd" />
          </linearGradient>
        </defs>

        {/* SILHOUETTE: UNA SOLA COPPIA DI ARTI */}

        <g
          fill="url(#anatomySkin)"
          stroke="#7f8a90"
          strokeWidth="1.15"
          strokeLinejoin="round"
        >
          {/* Gambe */}
          <path d="M87 181 Q98 189 108 188 L105 226 C104 245 100 261 98 278 L97 298 Q95 306 88 307 L82 304 Q79 300 81 293 L83 274 C83 256 79 239 78 222 L77 195 Z" />

          <path d="M133 181 Q122 189 112 188 L115 226 C116 245 120 261 122 278 L123 298 Q125 306 132 307 L138 304 Q141 300 139 293 L137 274 C137 256 141 239 142 222 L143 195 Z" />

          {/* Piedi */}
          <path d="M82 297 Q89 299 97 295 L98 313 Q99 319 91 321 L74 322 Q69 320 73 315 L82 307 Z" />
          <path d="M138 297 Q131 299 123 295 L122 313 Q121 319 129 321 L146 322 Q151 320 147 315 L138 307 Z" />

          {/* Braccio sinistro: continuo dalla spalla alla mano */}
          <path d="
            M79 55
            C69 56 63 63 60 75
            L52 105
            C49 114 51 123 56 129
            L47 161
            C45 168 45 174 42 181
            L37 190
            C35 196 40 201 46 199
            L56 190
            C61 185 63 177 66 168
            L77 135
            C81 125 83 115 82 105
            L89 78
            C90 68 86 59 79 55 Z
          " />

          {/* Braccio destro */}
          <path d="
            M141 55
            C151 56 157 63 160 75
            L168 105
            C171 114 169 123 164 129
            L173 161
            C175 168 175 174 178 181
            L183 190
            C185 196 180 201 174 199
            L164 190
            C159 185 157 177 154 168
            L143 135
            C139 125 137 115 138 105
            L131 78
            C130 68 134 59 141 55 Z
          " />

          {/* Torace, addome e bacino */}
          <path d="
            M84 52
            Q72 54 68 65
            L79 91
            L83 126
            Q82 153 91 179
            L85 190
            Q98 199 110 198
            Q122 199 135 190
            L129 179
            Q138 153 137 126
            L141 91
            L152 65
            Q148 54 136 52
            L122 49
            Q110 55 98 49 Z
          " />

          {/* Collo e testa */}
          <path d="M102 39 L102 56 Q110 62 118 56 L118 39 Z" />
          <ellipse cx="110" cy="23" rx="14" ry="18" />
        </g>

        {/* MUSCOLATURA ANTERIORE */}

        {view === 'front' ? (
          <g
            stroke="#758187"
            strokeWidth="1"
            strokeLinejoin="round"
          >
            {/* Deltoidi */}
            <path className={muscle('shoulders')}
              d="M72 64 Q80 58 86 64 Q92 69 88 78 Q84 87 75 84 Q68 78 72 64 Z" />
            <path className={muscle('shoulders')}
              d={mirror("M148 64 Q140 58 134 64 Q128 69 132 78 Q136 87 145 84 Q152 78 148 64 Z")} />

            {/* Grande pettorale */}
            <path className={muscle('chest')}
              d="M90 69 Q99 64 109 70 L109 92 Q99 97 91 90 Q85 81 90 69 Z" />
            <path className={muscle('chest')}
              d="M130 69 Q121 64 111 70 L111 92 Q121 97 129 90 Q135 81 130 69 Z" />

            {/* Bicipiti */}
            <path className={muscle('biceps')}
              d="M65 91 Q73 87 78 96 L74 119 Q70 127 64 121 L60 106 Z" />
            <path className={muscle('biceps')}
              d="M155 91 Q147 87 142 96 L146 119 Q150 127 156 121 L160 106 Z" />

            {/* Avambracci */}
            <path className={muscle('forearms')}
              d="M54 129 Q60 126 66 133 L59 160 Q56 169 50 164 L50 145 Z" />
            <path className={muscle('forearms')}
              d="M166 129 Q160 126 154 133 L161 160 Q164 169 170 164 L170 145 Z" />

            {/* Retto dell'addome */}
            <path className={muscle('abs')}
              d="M96 98 Q103 96 109 99 L109 155 Q103 159 97 153 L94 120 Z" />
            <path className={muscle('abs')}
              d="M124 98 Q117 96 111 99 L111 155 Q117 159 123 153 L126 120 Z" />

            {/* Quadricipiti */}
            <path className={muscle('quads')}
              d="M85 181 Q96 184 106 192 L103 232 Q100 247 93 251 Q87 247 84 231 L81 204 Z" />
            <path className={muscle('quads')}
              d="M135 181 Q124 184 114 192 L117 232 Q120 247 127 251 Q133 247 136 231 L139 204 Z" />

            {/* Polpacci */}
            <path className={muscle('calves')}
              d="M84 252 Q91 250 98 257 L95 288 Q91 295 85 290 L82 273 Z" />
            <path className={muscle('calves')}
              d="M136 252 Q129 250 122 257 L125 288 Q129 295 135 290 L138 273 Z" />

            {/* Linee anatomiche */}
            <g fill="none" stroke="#78858a" strokeWidth=".8" opacity=".8">
              <path d="M88 66 Q100 75 110 73 Q120 75 132 66" />
              <path d="M110 72 V95" />
              <path d="M98 115 H122 M97 129 H123 M98 143 H122" />
              <path d="M85 184 Q110 191 135 184" />
              <path d="M110 193 V198" />
            </g>
          </g>
        ) : (
          /* MUSCOLATURA POSTERIORE */
          <g
            stroke="#758187"
            strokeWidth="1"
            strokeLinejoin="round"
          >
            {/* Deltoidi posteriori */}
            <path className={muscle('shoulders')}
              d="M72 64 Q80 58 86 64 Q92 69 88 78 Q84 87 75 84 Q68 78 72 64 Z" />
            <path className={muscle('shoulders')}
              d="M148 64 Q140 58 134 64 Q128 69 132 78 Q136 87 145 84 Q152 78 148 64 Z" />

            {/* Trapezio */}
            <path className={muscle('back')}
              d="M98 58 Q110 68 122 58 L133 81 Q123 96 110 104 Q97 96 87 81 Z" />

            {/* Gran dorsale */}
            <path className={muscle('back')}
              d="M88 86 Q99 87 106 101 L104 145 Q97 152 87 139 L83 110 Z" />
            <path className={muscle('back')}
              d="M132 86 Q121 87 114 101 L116 145 Q123 152 133 139 L137 110 Z" />

            {/* Tricipiti */}
            <path className={muscle('triceps')}
              d="M65 91 Q73 87 78 96 L74 119 Q70 127 64 121 L60 106 Z" />
            <path className={muscle('triceps')}
              d="M155 91 Q147 87 142 96 L146 119 Q150 127 156 121 L160 106 Z" />

            {/* Avambracci */}
            <path className={muscle('forearms')}
              d="M54 129 Q60 126 66 133 L59 160 Q56 169 50 164 L50 145 Z" />
            <path className={muscle('forearms')}
              d="M166 129 Q160 126 154 133 L161 160 Q164 169 170 164 L170 145 Z" />

            {/* Glutei */}
            <path className={muscle('glutes')}
              d="M87 148 Q98 141 109 150 L107 180 Q98 188 87 179 Z" />
            <path className={muscle('glutes')}
              d="M133 148 Q122 141 111 150 L113 180 Q122 188 133 179 Z" />

            {/* Femorali */}
            <path className={muscle('hamstrings')}
              d="M88 183 Q98 181 106 189 L103 241 Q98 250 90 247 L84 215 Z" />
            <path className={muscle('hamstrings')}
              d="M132 183 Q122 181 114 189 L117 241 Q122 250 130 247 L136 215 Z" />

            {/* Gastrocnemi */}
            <path className={muscle('calves')}
              d="M84 252 Q91 250 98 257 L95 288 Q91 295 85 290 L82 273 Z" />
            <path className={muscle('calves')}
              d="M136 252 Q129 250 122 257 L125 288 Q129 295 135 290 L138 273 Z" />

            {/* Linee anatomiche posteriori */}
            <g fill="none" stroke="#78858a" strokeWidth=".8" opacity=".8">
              <path d="M110 64 V181" />
              <path d="M88 82 Q98 92 110 101 Q122 92 132 82" />
              <path d="M87 146 Q99 155 110 148 Q121 155 133 146" />
              <path d="M85 183 Q110 190 135 183" />
            </g>
          </g>
        )}
      </svg>

      {!compact && (
        <span className="exercise-anatomy-label">
          {view === 'front' ? t('VISTA ANTERIORE') : t('VISTA POSTERIORE')}
        </span>
      )}
    </div>
  );
}
