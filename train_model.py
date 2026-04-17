"""
Local training script for the Skincare AI model.
Reproduces the exact Colab training pipeline:
  MobileNetV2 (128x128, ImageNet, include_top=False)
  + GlobalAveragePooling2D + Dense(128, relu) + Dropout(0.3) + Dense(3, softmax)

Usage: python train_model.py
Output: backend/models/skin_type_model.h5
"""

import os
import shutil

import numpy as np
import tensorflow as tf
from sklearn.model_selection import train_test_split
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau
from tensorflow.keras.layers import Dense, Dropout, GlobalAveragePooling2D
from tensorflow.keras.models import Model
from tensorflow.keras.preprocessing.image import ImageDataGenerator

# ---------- paths ----------
DATASET_PATH = "/Users/margavya/Downloads/skin type dataset"
SPLIT_PATH = "/tmp/skin_split_dataset"
OUTPUT_PATH = "backend/models/skin_type_model.h5"

IMG_SIZE = (128, 128)
BATCH_SIZE = 32
CLASSES = ["acne", "dry", "normal"]

# ---------- 1. split dataset ----------
print("Splitting dataset into train/val/test ...")
if os.path.exists(SPLIT_PATH):
    shutil.rmtree(SPLIT_PATH)

for split in ["train", "val", "test"]:
    for cls in CLASSES:
        os.makedirs(os.path.join(SPLIT_PATH, split, cls), exist_ok=True)

for cls in CLASSES:
    src = os.path.join(DATASET_PATH, cls)
    all_imgs = [f for f in os.listdir(src) if f.lower().endswith((".jpg", ".jpeg", ".png"))]
    train_imgs, temp = train_test_split(all_imgs, test_size=0.3, random_state=42)
    val_imgs, test_imgs = train_test_split(temp, test_size=0.33, random_state=42)
    for img in train_imgs:
        shutil.copy(os.path.join(src, img), os.path.join(SPLIT_PATH, "train", cls, img))
    for img in val_imgs:
        shutil.copy(os.path.join(src, img), os.path.join(SPLIT_PATH, "val", cls, img))
    for img in test_imgs:
        shutil.copy(os.path.join(src, img), os.path.join(SPLIT_PATH, "test", cls, img))

# ---------- 2. data generators ----------
train_datagen = ImageDataGenerator(
    rescale=1.0 / 255,
    rotation_range=20,
    width_shift_range=0.2,
    height_shift_range=0.2,
    horizontal_flip=True,
    zoom_range=0.2,
)
val_test_datagen = ImageDataGenerator(rescale=1.0 / 255)

train_gen = train_datagen.flow_from_directory(
    os.path.join(SPLIT_PATH, "train"), target_size=IMG_SIZE, batch_size=BATCH_SIZE, class_mode="categorical"
)
val_gen = val_test_datagen.flow_from_directory(
    os.path.join(SPLIT_PATH, "val"), target_size=IMG_SIZE, batch_size=BATCH_SIZE, class_mode="categorical"
)
test_gen = val_test_datagen.flow_from_directory(
    os.path.join(SPLIT_PATH, "test"), target_size=IMG_SIZE, batch_size=BATCH_SIZE, class_mode="categorical", shuffle=False
)

CLASS_NAMES = list(train_gen.class_indices.keys())
print(f"Classes: {CLASS_NAMES}")
print(f"Train: {train_gen.samples}, Val: {val_gen.samples}, Test: {test_gen.samples}")

# ---------- 3. build model ----------
print("\nBuilding MobileNetV2 model ...")
base_model = MobileNetV2(input_shape=(128, 128, 3), include_top=False, weights="imagenet")
base_model.trainable = False

x = base_model.output
x = GlobalAveragePooling2D()(x)
x = Dense(128, activation="relu")(x)
x = Dropout(0.3)(x)
output = Dense(3, activation="softmax")(x)
model = Model(inputs=base_model.input, outputs=output)

model.compile(optimizer="adam", loss="categorical_crossentropy", metrics=["accuracy"])

# ---------- 4. phase 1: train top layers ----------
print("\n--- Phase 1: Training top layers ---")
callbacks = [
    EarlyStopping(patience=5, restore_best_weights=True, verbose=1),
    ReduceLROnPlateau(factor=0.5, patience=3, verbose=1),
]
model.fit(train_gen, epochs=10, validation_data=val_gen, callbacks=callbacks)

# ---------- 5. phase 2: fine-tune last 30 layers ----------
print("\n--- Phase 2: Fine-tuning last 30 layers ---")
base_model.trainable = True
for layer in base_model.layers[:-30]:
    layer.trainable = False
model.compile(optimizer=tf.keras.optimizers.Adam(learning_rate=1e-5), loss="categorical_crossentropy", metrics=["accuracy"])
model.fit(train_gen, epochs=20, validation_data=val_gen, callbacks=callbacks)

# ---------- 6. phase 3: deeper fine-tune last 50 layers ----------
print("\n--- Phase 3: Deeper fine-tuning last 50 layers ---")
base_model.trainable = True
for layer in base_model.layers[:-50]:
    layer.trainable = False
model.compile(optimizer=tf.keras.optimizers.Adam(learning_rate=1e-4), loss="categorical_crossentropy", metrics=["accuracy"])
callbacks_ft = [
    EarlyStopping(patience=10, restore_best_weights=True, verbose=1),
    ReduceLROnPlateau(factor=0.3, patience=5, min_lr=1e-7, verbose=1),
]
model.fit(train_gen, epochs=30, validation_data=val_gen, callbacks=callbacks_ft)

# ---------- 7. evaluate ----------
test_loss, test_acc = model.evaluate(test_gen, verbose=0)
print(f"\nTest Accuracy: {test_acc * 100:.2f}%")
print(f"Test Loss: {test_loss:.4f}")

# ---------- 8. save ----------
os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
model.save(OUTPUT_PATH)
print(f"\nModel saved to {OUTPUT_PATH}")

# cleanup
shutil.rmtree(SPLIT_PATH)
print("Done!")
