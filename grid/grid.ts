namespace $ {

	export type $bog_filword_grid_placed = {
		word: string
		cells: number[]
	}

	export function $bog_filword_grid_near( cell: number, size: number ) {

		const row = Math.floor( cell / size )
		const col = cell % size

		return [
			... row > 0 ? [ cell - size ] : [],
			... row < size - 1 ? [ cell + size ] : [],
			... col > 0 ? [ cell - 1 ] : [],
			... col < size - 1 ? [ cell + 1 ] : [],
		]
	}

	export function $bog_filword_grid_parts( free: ReadonlySet< number >, size: number ) {

		const seen = new Set< number >()
		const parts = [] as number[]

		for( const cell of free ) {

			if( seen.has( cell ) ) continue

			const queue = [ cell ]
			seen.add( cell )

			for( let index = 0; index < queue.length; ++index ) {
				for( const next of $bog_filword_grid_near( queue[ index ], size ) ) {
					if( !free.has( next ) || seen.has( next ) ) continue
					seen.add( next )
					queue.push( next )
				}
			}

			parts.push( queue.length )
		}

		return parts
	}

	export function $bog_filword_grid_cover(
		cells: readonly number[],
		size: number,
		stock: ReadonlyMap< number, number >,
		random = Math.random,
	) {

		const free = new Set( cells )
		const left = new Map( stock )
		const lengths = [ ... stock.keys() ].sort( ( a, b )=> a - b )
		const min = lengths[0] ?? Infinity
		const paths = [] as number[][]

		const degree = ( cell: number )=> $bog_filword_grid_near( cell, size ).filter( next => free.has( next ) ).length

		while( free.size ) {

			let start = -1
			let best = Infinity
			for( const cell of free ) {
				const deg = degree( cell )
				if( deg < best || ( deg === best && random() < .3 ) ) [ start, best ] = [ cell, deg ]
			}

			const wanted = lengths.filter( len => left.get( len )! > 0 && len <= free.size )
			if( !wanted.length ) return null

			const target = wanted[ Math.floor( random() * wanted.length ) ]
			const path = [ start ]
			free.delete( start )

			while( path.length < target ) {
				const options = $bog_filword_grid_near( path.at( -1 )!, size )
					.filter( next => free.has( next ) )
					.map( next => [ next, degree( next ) + random() * 1.2 ] as const )
					.sort( ( a, b )=> a[1] - b[1] )
				if( !options.length ) break
				path.push( options[0][0] )
				free.delete( options[0][0] )
			}

			while( path.length > min && !left.get( path.length ) ) free.add( path.pop()! )
			if( !left.get( path.length ) ) return null

			left.set( path.length, left.get( path.length )! - 1 )
			paths.push( path )

			if( $bog_filword_grid_parts( free, size ).some( part => part < min ) ) return null
		}

		return paths
	}

	export function $bog_filword_grid(
		words: readonly string[],
		size: number,
		cells = Array.from( { length: size * size }, ( _, cell )=> cell ),
		random = Math.random,
	) {

		const pool = new Map< number, string[] >()
		for( const word of new Set( words ) ) {
			pool.set( word.length, [ ... pool.get( word.length ) ?? [], word ] )
		}

		const stock = new Map( [ ... pool ].map( ([ len, list ])=> [ len, list.length ] as const ) )

		let paths = null as number[][] | null
		for( let attempt = 0; attempt < 300 && !paths; ++attempt ) {
			paths = $bog_filword_grid_cover( cells, size, stock, random )
		}
		if( !paths ) return $mol_fail( new Error( 'Слов не хватает на такую сетку' ) )

		const letters = Array< string >( size * size ).fill( '' )
		const placed = paths.map( path => {
			const word = pool.get( path.length )!.shift()!
			path.forEach( ( cell, index )=> letters[ cell ] = word[ index ] )
			return { word, cells: path } as $bog_filword_grid_placed
		} )

		return { size, cells, letters, placed }
	}

}
