#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define NAME_SIZE 60

typedef struct Node {
    int id;
    char name[NAME_SIZE];
    char type[10];
    struct Node *left;
    struct Node *right;
} Node;

int nextId = 1;

Node *createNode(const char *name, const char *type) {
    Node *node = (Node *)malloc(sizeof(Node));

    if (node == NULL) {
        printf("\nMemory allocation failed.\n");
        exit(1);
    }

    node->id = nextId++;
    strcpy(node->name, name);
    strcpy(node->type, type);
    node->left = NULL;
    node->right = NULL;
    return node;
}

Node *findNodeById(Node *root, int id) {
    Node *found;

    if (root == NULL) {
        return NULL;
    }

    if (root->id == id) {
        return root;
    }

    found = findNodeById(root->left, id);
    if (found != NULL) {
        return found;
    }

    return findNodeById(root->right, id);
}

void displayNodes(Node *root) {
    if (root == NULL) {
        return;
    }

    printf("ID %d -> %s (%s)\n", root->id, root->name, root->type);
    displayNodes(root->left);
    displayNodes(root->right);
}

void insertNode(Node *root) {
    int parentId;
    int side;
    char name[NAME_SIZE];
    char type[10];
    Node *parent;

    printf("\nAvailable parent folders:\n");
    displayNodes(root);

    printf("\nEnter parent node ID: ");
    scanf("%d", &parentId);
    parent = findNodeById(root, parentId);

    if (parent == NULL) {
        printf("\nParent not found.\n");
        return;
    }

    if (strcmp(parent->type, "folder") != 0) {
        printf("\nOnly folders can have child nodes.\n");
        return;
    }

    printf("Enter new item name: ");
    scanf(" %[^\n]", name);
    printf("Enter type (folder/file): ");
    scanf("%9s", type);
    printf("Insert on 1.Left or 2.Right: ");
    scanf("%d", &side);

    if (side == 1) {
        if (parent->left != NULL) {
            printf("\nLeft child already exists.\n");
            return;
        }
        parent->left = createNode(name, type);
    } else if (side == 2) {
        if (parent->right != NULL) {
            printf("\nRight child already exists.\n");
            return;
        }
        parent->right = createNode(name, type);
    } else {
        printf("\nInvalid side selection.\n");
        return;
    }

    printf("\nNode inserted successfully.\n");
}

void preorder(Node *root) {
    if (root == NULL) {
        return;
    }

    printf("%s -> ", root->name);
    preorder(root->left);
    preorder(root->right);
}

void inorder(Node *root) {
    if (root == NULL) {
        return;
    }

    inorder(root->left);
    printf("%s -> ", root->name);
    inorder(root->right);
}

void postorder(Node *root) {
    if (root == NULL) {
        return;
    }

    postorder(root->left);
    postorder(root->right);
    printf("%s -> ", root->name);
}

void showStructure(Node *root, int level, const char *label) {
    int i;

    if (root == NULL) {
        return;
    }

    for (i = 0; i < level; i++) {
        printf("    ");
    }

    printf("%s %s (%s)\n", label, root->name, root->type);
    showStructure(root->left, level + 1, "L:");
    showStructure(root->right, level + 1, "R:");
}

int main(void) {
    int choice;
    Node *root = createNode("Root", "folder");
    root->left = createNode("Projects", "folder");
    root->right = createNode("Media", "folder");
    root->left->left = createNode("Resume.pdf", "file");
    root->left->right = createNode("Screenshots", "folder");
    root->right->left = createNode("Songs.mp3", "file");

    do {
        printf("\n=== File System Directory Using Binary Tree ===\n");
        printf("1. Insert node\n");
        printf("2. Display hierarchy\n");
        printf("3. Pre-order traversal\n");
        printf("4. In-order traversal\n");
        printf("5. Post-order traversal\n");
        printf("6. Exit\n");
        printf("Enter your choice: ");
        scanf("%d", &choice);

        switch (choice) {
            case 1:
                insertNode(root);
                break;
            case 2:
                printf("\nDirectory structure:\n");
                showStructure(root, 0, "Root:");
                break;
            case 3:
                printf("\nPre-order: ");
                preorder(root);
                printf("NULL\n");
                break;
            case 4:
                printf("\nIn-order: ");
                inorder(root);
                printf("NULL\n");
                break;
            case 5:
                printf("\nPost-order: ");
                postorder(root);
                printf("NULL\n");
                break;
            case 6:
                printf("\nExiting file system directory project.\n");
                break;
            default:
                printf("\nInvalid choice. Try again.\n");
        }
    } while (choice != 6);

    return 0;
}
