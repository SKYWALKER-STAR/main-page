#!/bin/bash

array=(0 1 2 3 4 5 6)
num=${#array[*]}

array_node=(1 2 3 4 5 6 7)
num_node=${#array[*]}

curl -XPOST 'http://application:password@localhost:9200/_cluster/reroute' -H 'Content-Type: Application/json' -d '
		{
			"commands" : [
				{
					"allocate_empty_primary": {
						"index": "'$1'",
						"shard": '$2',
						"node": "node-'$3'",
						"accept_data_loss": true
					}
				}
			]
}' | python -m json.tool
