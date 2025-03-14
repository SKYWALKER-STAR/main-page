#!/bin/bash

array=(0 1 2 3 4 5 6)
num=${#array[*]}

array_node=(1 2 3 4 5 6 7)
num_node=${#array[*]}

for i in `cat $1`
do
	randnum=${array[$((RANDOM%num))]}
	randnum_node=${array_node[$((RANDOM%num_node))]}
	INDEX=`echo $i | awk -F "-" '{print $1}'`
	SHARD=`echo $i | awk -F "-" '{print $2}'`

	echo $INDEX
	echo $SHARD

	curl -XPOST 'http://application:password@localhost:9200/_cluster/reroute' -H 'Content-Type: Application/json' -d '
			{
				"commands" : [
					{
						"allocate_replica": {
						"index": "'$INDEX'",
						"shard": '$SHARD',
						"node": "node-'$randnum_node'"
						}
					}
				]
	}' | python -m json.tool
done
