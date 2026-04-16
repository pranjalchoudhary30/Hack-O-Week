#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define TITLE_SIZE 60
#define ARTIST_SIZE 60

typedef struct Song {
    char title[TITLE_SIZE];
    char artist[ARTIST_SIZE];
    struct Song *prev;
    struct Song *next;
} Song;

Song *head = NULL;
Song *tail = NULL;

Song *createSong(const char *title, const char *artist) {
    Song *newSong = (Song *)malloc(sizeof(Song));

    if (newSong == NULL) {
        printf("\nMemory allocation failed.\n");
        exit(1);
    }

    strcpy(newSong->title, title);
    strcpy(newSong->artist, artist);
    newSong->prev = NULL;
    newSong->next = NULL;
    return newSong;
}

void addToFront(void) {
    char title[TITLE_SIZE];
    char artist[ARTIST_SIZE];
    Song *newSong;

    printf("\nEnter song title: ");
    scanf(" %[^\n]", title);
    printf("Enter artist name: ");
    scanf(" %[^\n]", artist);

    newSong = createSong(title, artist);

    if (head == NULL) {
        head = newSong;
        tail = newSong;
    } else {
        newSong->next = head;
        head->prev = newSong;
        head = newSong;
    }

    printf("\nSong added to the front.\n");
}

void addToEnd(void) {
    char title[TITLE_SIZE];
    char artist[ARTIST_SIZE];
    Song *newSong;

    printf("\nEnter song title: ");
    scanf(" %[^\n]", title);
    printf("Enter artist name: ");
    scanf(" %[^\n]", artist);

    newSong = createSong(title, artist);

    if (tail == NULL) {
        head = newSong;
        tail = newSong;
    } else {
        tail->next = newSong;
        newSong->prev = tail;
        tail = newSong;
    }

    printf("\nSong added to the end.\n");
}

void seedSong(const char *title, const char *artist) {
    Song *newSong = createSong(title, artist);

    if (tail == NULL) {
        head = newSong;
        tail = newSong;
    } else {
        tail->next = newSong;
        newSong->prev = tail;
        tail = newSong;
    }
}

void deleteByPosition(void) {
    int position;
    int index = 1;
    Song *current = head;

    if (head == NULL) {
        printf("\nPlaylist is empty.\n");
        return;
    }

    printf("\nEnter position to delete: ");
    scanf("%d", &position);

    while (current != NULL && index < position) {
        current = current->next;
        index++;
    }

    if (current == NULL) {
        printf("\nInvalid position.\n");
        return;
    }

    if (current->prev != NULL) {
        current->prev->next = current->next;
    } else {
        head = current->next;
    }

    if (current->next != NULL) {
        current->next->prev = current->prev;
    } else {
        tail = current->prev;
    }

    printf("\nDeleted song: %s\n", current->title);
    free(current);
}

void reversePlaylist(void) {
    Song *current = head;
    Song *temp = NULL;

    while (current != NULL) {
        temp = current->prev;
        current->prev = current->next;
        current->next = temp;
        current = current->prev;
    }

    temp = head;
    head = tail;
    tail = temp;

    printf("\nPlaylist order reversed for shuffle mode.\n");
}

void displayPlaylist(void) {
    int position = 1;
    Song *current = head;

    if (head == NULL) {
        printf("\nPlaylist is empty.\n");
        return;
    }

    printf("\nCurrent playlist:\n");
    while (current != NULL) {
        printf("%d. %s - %s\n", position, current->title, current->artist);
        current = current->next;
        position++;
    }
}

int main(void) {
    int choice;

    seedSong("Midnight Drive", "Aarav Beats");
    seedSong("Ocean Lights", "Rhea Sky");
    seedSong("City Echo", "Nova Lane");

    do {
        printf("\n=== Playlist Shuffle Using Doubly Linked List ===\n");
        printf("1. Add song to front\n");
        printf("2. Add song to end\n");
        printf("3. Delete song by position\n");
        printf("4. Reverse playlist\n");
        printf("5. Display playlist\n");
        printf("6. Exit\n");
        printf("Enter your choice: ");
        scanf("%d", &choice);

        switch (choice) {
            case 1:
                addToFront();
                break;
            case 2:
                addToEnd();
                break;
            case 3:
                deleteByPosition();
                break;
            case 4:
                reversePlaylist();
                break;
            case 5:
                displayPlaylist();
                break;
            case 6:
                printf("\nExiting playlist project.\n");
                break;
            default:
                printf("\nInvalid choice. Try again.\n");
        }
    } while (choice != 6);

    return 0;
}
