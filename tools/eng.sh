# usage: eng.sh file startpattern endpattern
grep -v '^\s*$' "$1" | grep -vP '[\x{0900}-\x{097F}]' | awk -v s="$2" -v e="$3" 'f==0 && $0 ~ s {f=1} f==1 {print} f==1 && $0 ~ e {n++; if(n>=1) exit}'
