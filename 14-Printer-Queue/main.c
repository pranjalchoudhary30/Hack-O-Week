#include <stdio.h>
#include <string.h>

#define MAX_JOBS 10
#define TITLE_LEN 60

typedef struct {
    int id;
    char title[TITLE_LEN];
    int pages;
} PrintJob;

PrintJob queue[MAX_JOBS];
int front = -1;
int rear = -1;
int nextId = 1;

int isEmpty(void) {
    return front == -1;
}

int isFull(void) {
    return rear == MAX_JOBS - 1;
}

void enqueueJob(void) {
    PrintJob job;

    if (isFull()) {
        printf("\nQueue is full. Cannot add more print jobs.\n");
        return;
    }

    job.id = nextId++;
    printf("Enter document name: ");
    scanf(" %59[^\n]", job.title);
    printf("Enter page count: ");
    scanf("%d", &job.pages);

    if (isEmpty()) {
        front = 0;
    }

    rear++;
    queue[rear] = job;
    printf("\nJob added successfully. Token ID: %d\n", job.id);
}

void dequeueJob(void) {
    if (isEmpty()) {
        printf("\nNo print jobs in queue.\n");
        return;
    }

    printf("\nPrinting completed for ID %d - %s (%d pages)\n",
           queue[front].id, queue[front].title, queue[front].pages);

    if (front == rear) {
        front = -1;
        rear = -1;
    } else {
        front++;
    }
}

void displayQueue(void) {
    int i;

    if (isEmpty()) {
        printf("\nQueue is empty.\n");
        return;
    }

    printf("\nPending Print Jobs:\n");
    printf("ID\tPages\tDocument\n");
    printf("---------------------------------------\n");

    for (i = front; i <= rear; i++) {
        printf("%d\t%d\t%s\n", queue[i].id, queue[i].pages, queue[i].title);
    }
}

void peekJob(void) {
    if (isEmpty()) {
        printf("\nQueue is empty.\n");
        return;
    }

    printf("\nNext job: ID %d - %s (%d pages)\n",
           queue[front].id, queue[front].title, queue[front].pages);
}

int main(void) {
    int choice;

    do {
        printf("\n=== Printer Queue Manager ===\n");
        printf("1. Add print job\n");
        printf("2. Process next job\n");
        printf("3. View queue\n");
        printf("4. Peek next job\n");
        printf("5. Exit\n");
        printf("Enter your choice: ");
        scanf("%d", &choice);

        switch (choice) {
            case 1:
                enqueueJob();
                break;
            case 2:
                dequeueJob();
                break;
            case 3:
                displayQueue();
                break;
            case 4:
                peekJob();
                break;
            case 5:
                printf("\nExiting Printer Queue Manager.\n");
                break;
            default:
                printf("\nInvalid choice. Try again.\n");
        }
    } while (choice != 5);

    return 0;
}
