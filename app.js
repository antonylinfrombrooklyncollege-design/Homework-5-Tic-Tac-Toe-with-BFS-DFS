// We need to create the factory that creates nodes.

class Node {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
  }
}

class BinaryTree {
  constructor(root = null) {
    this.root = root;
  }

  printtree() {
    const traverse = (node) => {
      if (!node) return;
      console.log(node.value);
      traverse(node.left);
      traverse(node.right);
    };
    traverse(this.root);
  }

  insert(value) {
    // Create a new node with the given value and insert it into the tree.
    const newNode = new Node(value);
    if (!this.root) {
      this.root = newNode;
    } else {
      // temp current
      let current = this.root;
      while (true) {
        if (value < current.value) {
          if (!current.left) {
            current.left = newNode;
            break;
          }
          current = current.left;
        } else {
          if (!current.right) {
            current.right = newNode;
            break;
          }
          current = current.right;
        }
      }
    }
  }
}

const newTree = new BinaryTree();

// newTree.insert(1);
// newTree.insert(2);
// newTree.insert(2.5);
// newTree.insert(3);

const parent = new Node(1);

const child1 = new Node(2);
const child2 = new Node(3);

parent.left = child1;
parent.right = child2;

const child3 = new Node(4);
const child4 = new Node(5);

child1.left = child3;
child1.right = child4;

const child5 = new Node(6);
const child6 = new Node(7);

child2.left = child5;
child2.right = child6;

function printTree(node) {
  if (!node) return;

  printTree(node.left);

  printTree(node.right);
  console.log(node.value);
}

printTree(parent);

// newTree.insert(4);
// newTree.insert(5);
// newTree.insert(6);

// newTree.insert(0);
// newTree.insert(-1);
// newTree.insert(2);

//console.log(newTree);

//newTree.printtree();
// const parent = new Node(1);
// const child1 = new Node(2);

// const child2 = new Node(3);

// console.log(parent);
// console.log(child1);
// console.log(child2);

// take parent object and assign children

// parent.left = child1;

// parent.right = child2;

// console.log(parent);
