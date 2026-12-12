# Homework-5-Tic-Tac-Toe-with-BFS-DFS

I chose to build the computer opponent, hint, and scoreboard.

Question 1:
Each search visited 5,478 board states for both BFS and DFS.

Question 2:
The counts are the same because they both use visited = new Set(). They differ in order and memory profile. BFS goes level by level while DFS goes as far as possible in one direction before retracing. BFS follows FIFO behavior while DFS follows LIFO
