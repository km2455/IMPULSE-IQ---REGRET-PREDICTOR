import pandas as pd

def load_datasets():

    dataset1 = pd.read_csv("data/dataset1.csv")
    dataset2 = pd.read_csv("data/dataset2.csv")

    print("Dataset1 shape:", dataset1.shape)
    print("Dataset2 shape:", dataset2.shape)

    df = pd.concat([dataset1, dataset2], ignore_index=True)

    print("Combined dataset shape:", df.shape)

    return df