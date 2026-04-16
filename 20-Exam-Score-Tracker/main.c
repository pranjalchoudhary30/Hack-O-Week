#include <stdio.h>
#include <string.h>

#define MAX_STUDENTS 50

int scores[MAX_STUDENTS];
char names[MAX_STUDENTS][40];
int count = 0;

void addScore(void) {
    if (count == MAX_STUDENTS) {
        printf("\nScore list is full.\n");
        return;
    }

    printf("\nEnter student name: ");
    scanf(" %[^\n]", names[count]);
    printf("Enter score (0-100): ");
    scanf("%d", &scores[count]);

    if (scores[count] < 0 || scores[count] > 100) {
        printf("\nInvalid score.\n");
        return;
    }

    count++;
    printf("\nScore added successfully.\n");
}

void displayScores(void) {
    int i;

    if (count == 0) {
        printf("\nNo scores available.\n");
        return;
    }

    printf("\nStudent scores:\n");
    for (i = 0; i < count; i++) {
        printf("%d. %s - %d\n", i + 1, names[i], scores[i]);
    }
}

void findMinMax(void) {
    int i;
    int min;
    int max;

    if (count == 0) {
        printf("\nNo scores available.\n");
        return;
    }

    min = scores[0];
    max = scores[0];

    for (i = 1; i < count; i++) {
        if (scores[i] < min) {
            min = scores[i];
        }
        if (scores[i] > max) {
            max = scores[i];
        }
    }

    printf("\nMinimum score: %d\n", min);
    printf("Maximum score: %d\n", max);
}

void showAverage(void) {
    int i;
    int sum = 0;

    if (count == 0) {
        printf("\nNo scores available.\n");
        return;
    }

    for (i = 0; i < count; i++) {
        sum += scores[i];
    }

    printf("\nAverage score: %.2f\n", (float)sum / count);
}

void frequencyCount(void) {
    int freq[101] = {0};
    int i;

    if (count == 0) {
        printf("\nNo scores available.\n");
        return;
    }

    for (i = 0; i < count; i++) {
        freq[scores[i]]++;
    }

    printf("\nScore frequency table:\n");
    for (i = 0; i <= 100; i++) {
        if (freq[i] > 0) {
            printf("Score %d -> %d time(s)\n", i, freq[i]);
        }
    }
}

int main(void) {
    int choice;

    scores[count] = 74;
    strcpy(names[count++], "Aanya");
    scores[count] = 88;
    strcpy(names[count++], "Kabir");
    scores[count] = 92;
    strcpy(names[count++], "Riya");
    scores[count] = 74;
    strcpy(names[count++], "Vihaan");

    do {
        printf("\n=== Exam Score Tracker Using Arrays ===\n");
        printf("1. Add score\n");
        printf("2. Display scores\n");
        printf("3. Find minimum and maximum score\n");
        printf("4. Show average score\n");
        printf("5. Show frequency count\n");
        printf("6. Exit\n");
        printf("Enter your choice: ");
        scanf("%d", &choice);

        switch (choice) {
            case 1:
                addScore();
                break;
            case 2:
                displayScores();
                break;
            case 3:
                findMinMax();
                break;
            case 4:
                showAverage();
                break;
            case 5:
                frequencyCount();
                break;
            case 6:
                printf("\nExiting score tracker project.\n");
                break;
            default:
                printf("\nInvalid choice. Try again.\n");
        }
    } while (choice != 6);

    return 0;
}
