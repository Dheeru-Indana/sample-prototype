import pandas as pd
import numpy as np
import joblib
import os
import json
import warnings
warnings.filterwarnings('ignore')

os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import mean_absolute_error, r2_score
import tensorflow as tf
from tensorflow.keras.models import Sequential, Model
from tensorflow.keras.layers import (
    LSTM, Dense, Dropout, Input,
    BatchNormalization, Bidirectional
)
from tensorflow.keras.callbacks import (
    EarlyStopping, ReduceLROnPlateau
)
from tensorflow.keras.optimizers import Adam
from prophet import Prophet
from datetime import datetime, timedelta

DATA_PATH = os.path.join(
    os.path.dirname(__file__), '..', 'data',
    'dcs_training.csv'
)
MODEL_DIR = os.path.join(os.path.dirname(__file__), '..', 'models')
os.makedirs(MODEL_DIR, exist_ok=True)

print("=" * 60)
print("GigKavacham — LSTM DCS Forecasting Model")
print("=" * 60)

df = pd.read_csv(DATA_PATH)
print(f"Loaded {len(df)} rows")

le_tier = LabelEncoder()
df['tier_enc'] = le_tier.fit_transform(df['city_tier'])

SIGNAL_FEATURES = [
    'rainfall_score', 'aqi_score', 'heat_score',
    'order_drop_score', 'social_score',
]
CONTEXT_FEATURES = [
    'tier_enc', 'month_of_year', 'hour_of_day',
    'day_of_week', 'is_monsoon', 'is_heat_season',
    'prev_rainfall', 'prev_aqi', 'prev_heat',
    'current_dcs', 'prev_dcs', 'dcs_trend',
    'hist_avg_dcs',
]
ALL_FEATURES = SIGNAL_FEATURES + CONTEXT_FEATURES

SEQUENCE_LENGTH = 6

scaler_x = StandardScaler()
scaler_dcs = StandardScaler()

X_all = scaler_x.fit_transform(df[ALL_FEATURES])
y_dcs = df['forecast_dcs'].values.reshape(-1, 1)
y_prob = df['disruption_probability'].values
y_dcs_scaled = scaler_dcs.fit_transform(y_dcs)

def make_sequences(X, y_dcs, y_prob, seq_len):
    Xs, Yd, Yp = [], [], []
    for i in range(len(X) - seq_len):
        Xs.append(X[i:i + seq_len])
        Yd.append(y_dcs[i + seq_len])
        Yp.append(y_prob[i + seq_len])
    return np.array(Xs), np.array(Yd), np.array(Yp)

X_seq, y_dcs_seq, y_prob_seq = make_sequences(
    X_all, y_dcs_scaled, y_prob, SEQUENCE_LENGTH
)
print(f"Sequence shape: {X_seq.shape}")

split = int(len(X_seq) * 0.8)
X_train = X_seq[:split]
X_test  = X_seq[split:]
yd_train = y_dcs_seq[:split]
yd_test  = y_dcs_seq[split:]
yp_train = y_prob_seq[:split]
yp_test  = y_prob_seq[split:]

print("\nBuilding Bidirectional LSTM...")

inp = Input(shape=(SEQUENCE_LENGTH, len(ALL_FEATURES)))
x = Bidirectional(LSTM(64, return_sequences=True))(inp)
x = Dropout(0.2)(x)
x = BatchNormalization()(x)
x = Bidirectional(LSTM(32, return_sequences=False))(x)
x = Dropout(0.2)(x)
x = BatchNormalization()(x)
x = Dense(32, activation='relu')(x)
x = Dropout(0.15)(x)

out_dcs  = Dense(1, name='dcs_output')(x)
out_prob = Dense(1, activation='sigmoid', name='prob_output')(x)

model = Model(inputs=inp, outputs=[out_dcs, out_prob])
model.compile(
    optimizer=Adam(learning_rate=0.001),
    loss={
        'dcs_output':  'mse',
        'prob_output': 'binary_crossentropy',
    },
    loss_weights={
        'dcs_output':  0.7,
        'prob_output': 0.3,
    },
    metrics={
        'dcs_output':  ['mae'],
        'prob_output': ['accuracy'],
    },
)
print(model.summary())

callbacks = [
    EarlyStopping(
        patience=10, restore_best_weights=True,
        monitor='val_loss'
    ),
    ReduceLROnPlateau(
        patience=5, factor=0.5, min_lr=1e-5
    ),
]

print("\nTraining LSTM...")
history = model.fit(
    X_train,
    {'dcs_output': yd_train, 'prob_output': yp_train},
    validation_split=0.15,
    epochs=80,
    batch_size=64,
    callbacks=callbacks,
    verbose=1,
)

pred_dcs_scaled, pred_prob = model.predict(X_test, verbose=0)
pred_dcs   = scaler_dcs.inverse_transform(pred_dcs_scaled)
actual_dcs = scaler_dcs.inverse_transform(yd_test)

mae_dcs  = mean_absolute_error(actual_dcs, pred_dcs)
r2_dcs   = r2_score(actual_dcs, pred_dcs)
mae_prob = mean_absolute_error(yp_test, pred_prob.flatten())

print(f"\nLSTM DCS Forecast Results:")
print(f"  DCS MAE:  {mae_dcs:.2f}")
print(f"  DCS R2:   {r2_dcs:.4f}")
print(f"  Prob MAE: {mae_prob:.4f}")

print("\nTraining Prophet for 7-day weekly trend...")

prophet_df = pd.DataFrame({
    'ds': [
        datetime(2024, 1, 1) + timedelta(hours=i * 6)
        for i in range(len(df))
    ],
    'y': df['current_dcs'].values,
})

prophet_model = Prophet(
    seasonality_mode='multiplicative',
    yearly_seasonality=True,
    weekly_seasonality=True,
    daily_seasonality=True,
    changepoint_prior_scale=0.05,
)
prophet_model.add_seasonality(
    name='monsoon', period=365.25 / 4, fourier_order=5
)
prophet_model.fit(prophet_df)

future = prophet_model.make_future_dataframe(
    periods=28, freq='6h'
)
forecast = prophet_model.predict(future)
trend_avg = float(forecast['trend'].tail(28).mean())
print(f"  Prophet 7-day trend: {trend_avg:.1f}")

model.save(os.path.join(MODEL_DIR, 'dcs_lstm_model.keras'))
joblib.dump(scaler_x,      os.path.join(MODEL_DIR, 'dcs_scaler_x.pkl'))
joblib.dump(scaler_dcs,    os.path.join(MODEL_DIR, 'dcs_scaler_y.pkl'))
joblib.dump(le_tier,       os.path.join(MODEL_DIR, 'dcs_le_tier.pkl'))
joblib.dump(prophet_model, os.path.join(MODEL_DIR, 'dcs_prophet.pkl'))

metrics = {
    'model':           'BidirectionalLSTM_TwoHead',
    'sequence_length': SEQUENCE_LENGTH,
    'dcs_mae':         round(float(mae_dcs), 2),
    'dcs_r2':          round(float(r2_dcs), 4),
    'prob_mae':        round(float(mae_prob), 4),
    'features':        ALL_FEATURES,
    'architecture':    'BiLSTM(64)+BiLSTM(32)+Dense(32)+2heads',
    'prophet_trend':   round(trend_avg, 2),
}
with open(os.path.join(MODEL_DIR, 'dcs_metrics.json'), 'w') as f:
    json.dump(metrics, f, indent=2)

print(f"\nSaved: dcs_lstm_model.keras")
print(f"Saved: dcs_scaler_x.pkl, dcs_scaler_y.pkl")
print(f"Saved: dcs_le_tier.pkl, dcs_prophet.pkl")
print(f"Saved: dcs_metrics.json")
print("DCS model training complete.")