#include <stdio.h>

#define MAX_CUSTOMERS 5

int queue[MAX_CUSTOMERS];
int front = -1;
int rear = -1;
int nextToken = 101;

int isEmpty(void) {
    return front == -1;
}

int isFull(void) {
    return (front == 0 && rear == MAX_CUSTOMERS - 1) || (front == rear + 1);
}

void enqueueCustomer(void) {
    if (isFull()) {
        printf("\nATM queue is full. Please wait for a slot.\n");
        return;
    }

    if (isEmpty()) {
        front = 0;
        rear = 0;
    } else if (rear == MAX_CUSTOMERS - 1) {
        rear = 0;
    } else {
        rear++;
    }

    queue[rear] = nextToken++;
    printf("\nCustomer added successfully. Token number: %d\n", queue[rear]);
}

void dequeueCustomer(void) {
    if (isEmpty()) {
        printf("\nNo customers waiting in the ATM queue.\n");
        return;
    }

    printf("\nCustomer with token %d has been served.\n", queue[front]);

    if (front == rear) {
        front = -1;
        rear = -1;
    } else if (front == MAX_CUSTOMERS - 1) {
        front = 0;
    } else {
        front++;
    }
}

void displayQueue(void) {
    int i;

    if (isEmpty()) {
        printf("\nATM queue is empty.\n");
        return;
    }

    printf("\nCustomers currently in queue:\n");

    i = front;
    while (1) {
        printf("Token %d\n", queue[i]);

        if (i == rear) {
            break;
        }

        i = (i + 1) % MAX_CUSTOMERS;
    }
}

void peekCustomer(void) {
    if (isEmpty()) {
        printf("\nATM queue is empty.\n");
        return;
    }

    printf("\nNext customer to be served: Token %d\n", queue[front]);
}

int main(void) {
    int choice;

    do {
        printf("\n=== Bank ATM Circular Queue ===\n");
        printf("1. Add customer\n");
        printf("2. Serve customer\n");
        printf("3. Display queue\n");
        printf("4. Peek next customer\n");
        printf("5. Exit\n");
        printf("Enter your choice: ");
        scanf("%d", &choice);

        switch (choice) {
            case 1:
                enqueueCustomer();
                break;
            case 2:
                dequeueCustomer();
                break;
            case 3:
                displayQueue();
                break;
            case 4:
                peekCustomer();
                break;
            case 5:
                printf("\nExiting ATM queue system.\n");
                break;
            default:
                printf("\nInvalid choice. Try again.\n");
        }
    } while (choice != 5);

    return 0;
}
