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

	export function $bog_filword_grid_path( size: number, random = Math.random ) {

		let path = [] as number[]

		for( let row = 0; row < size; ++row ) {
			for( let col = 0; col < size; ++col ) {
				path.push( row * size + ( row % 2 ? size - 1 - col : col ) )
			}
		}

		for( let step = 0; step < size * size * 30; ++step ) {
			if( random() < .5 ) path.reverse()
			const near = $bog_filword_grid_near( path[0], size )
			const index = path.indexOf( near[ Math.floor( random() * near.length ) ] )
			if( index < 2 ) continue
			path = [ ... path.slice( 0, index ).reverse(), ... path.slice( index ) ]
		}

		return path
	}

	export function $bog_filword_grid_cut( total: number, stock: ReadonlyMap< number, number > ) {

		const lengths = [ ... stock.keys() ]
		const dead = new Set< string >()
		const left = new Map( stock )
		const cut = [] as number[]

		const fill = ( rest: number ): boolean => {

			if( rest === 0 ) return true

			const key = rest + ':' + lengths.map( len => left.get( len ) ).join( ',' )
			if( dead.has( key ) ) return false

			for( const len of $mol_array_shuffle( lengths ) ) {
				if( len > rest || !left.get( len ) ) continue
				left.set( len, left.get( len )! - 1 )
				cut.push( len )
				if( fill( rest - len ) ) return true
				cut.pop()
				left.set( len, left.get( len )! + 1 )
			}

			dead.add( key )
			return false
		}

		if( !fill( total ) ) return null
		return cut
	}

	export function $bog_filword_grid( words: readonly string[], size: number, random = Math.random ) {

		const pool = new Map< number, string[] >()
		for( const word of new Set( words ) ) {
			pool.set( word.length, [ ... pool.get( word.length ) ?? [], word ] )
		}

		const stock = new Map( [ ... pool ].map( ([ len, list ])=> [ len, list.length ] as const ) )
		const cut = $bog_filword_grid_cut( size * size, stock )
		if( !cut ) return $mol_fail( new Error( 'Слов не хватает на такую сетку' ) )

		const path = $bog_filword_grid_path( size, random )
		const letters = Array< string >( size * size ).fill( '' )
		const placed = [] as $bog_filword_grid_placed[]

		let start = 0
		for( const len of cut ) {
			const word = pool.get( len )!.shift()!
			const cells = path.slice( start, start + len )
			cells.forEach( ( cell, index )=> letters[ cell ] = word[ index ] )
			placed.push({ word, cells })
			start += len
		}

		return { size, letters, placed }
	}

}
